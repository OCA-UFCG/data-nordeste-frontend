import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  buildCagedWhere,
  CAGED_OCUPACAO_ROWS,
  CAGED_ROWS,
} from "@/features/panels/caged/cagedRows";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

export type CagedContagem = {
  admissoes: number;
  desligamentos: number;
  saldo: number;
};

export type CagedSecao = CagedContagem & { codigo: string; nome: string };

// `secoes`: as seções CNAE do setor, do maior saldo para o menor (o
// detalhamento do card ao clicar na coluna do setor).
export type CagedSetor = CagedContagem & {
  nome: string;
  secoes: CagedSecao[];
};

export type CagedOcupacao = { codigo: string; nome: string; saldo: number };

export type CagedSetorData = {
  setores: CagedSetor[];
  ocupacoes: CagedOcupacao[];
};

// Quantas ocupações o ranking mostra (o Figma tem dez).
export const CAGED_OCUPACOES_LIMITE = 10;

// O setor sem CNAE fica por último, qualquer que seja o saldo: é resíduo do
// registro, não um setor da economia.
const NAO_IDENTIFICADO = "Não identificado";

export type CagedSecaoRow = {
  nm_setor: string;
  cd_secao: string;
  nm_secao: string;
  admissoes: NumericCell;
  desligamentos: NumericCell;
  saldo: NumericCell;
};

const toSecao = (row: CagedSecaoRow): CagedSecao => ({
  codigo: row.cd_secao,
  nome: row.nm_secao,
  admissoes: toNumber(row.admissoes),
  desligamentos: toNumber(row.desligamentos),
  saldo: toNumber(row.saldo),
});

const somar = (secoes: readonly CagedContagem[]): CagedContagem =>
  secoes.reduce(
    (total, secao) => ({
      admissoes: total.admissoes + secao.admissoes,
      desligamentos: total.desligamentos + secao.desligamentos,
      saldo: total.saldo + secao.saldo,
    }),
    { admissoes: 0, desligamentos: 0, saldo: 0 },
  );

const porSaldo = (a: { saldo: number }, b: { saldo: number }) =>
  b.saldo - a.saldo;

const porSaldoComResiduoNoFim = (a: CagedSetor, b: CagedSetor) =>
  Number(a.nome === NAO_IDENTIFICADO) - Number(b.nome === NAO_IDENTIFICADO) ||
  porSaldo(a, b);

const secoesPorSetor = (rows: readonly CagedSecaoRow[]) =>
  rows.reduce((grupos, row) => {
    const secoes = grupos.get(row.nm_setor) ?? [];

    return grupos.set(row.nm_setor, [...secoes, toSecao(row)]);
  }, new Map<string, CagedSecao[]>());

/**
 * Junta as linhas por seção CNAE nos setores da economia (agricultura,
 * indústria…): cada setor soma as suas seções. Setores e seções vão do maior
 * saldo para o menor, com o "Não identificado" por último.
 *
 * @example agruparSetores(rows)[0] // { nome: "Serviços", saldo: 24931, secoes: [{ codigo: "P", nome: "Educação", … }, …], … }
 */
export const agruparSetores = (rows: readonly CagedSecaoRow[]): CagedSetor[] =>
  [...secoesPorSetor(rows)]
    .map(([nome, secoes]) => ({
      nome,
      ...somar(secoes),
      secoes: [...secoes].sort(porSaldo),
    }))
    .sort(porSaldoComResiduoNoFim);

// Seções do mês com o recorte completo (área, UF, município).
const loadSecoes = async (query: SqlQuery, filters: CagedFilters) => {
  const where = buildCagedWhere(filters, {
    periodo: { kind: "mes" },
    byUf: true,
    byMunicipality: true,
  });

  return query<CagedSecaoRow>(
    `SELECT nm_setor, cd_secao, nm_secao, SUM(admissoes) AS admissoes,
       SUM(desligamentos) AS desligamentos, SUM(saldo) AS saldo
     FROM ${CAGED_ROWS} WHERE ${where.sql}
     GROUP BY nm_setor, cd_secao, nm_secao`,
    where.params,
  );
};

// PERF: só o mês. O ano inteiro do Nordeste lê ~115 MB da matview de
// ocupação e, com o cache frio, passou de 30 s no gamma (05/12/2026), acima
// do `statement_timeout` de 15 s; o mês leva ~2 s frio e ~100 ms quente.
const loadOcupacoes = async (
  query: SqlQuery,
  filters: CagedFilters,
): Promise<CagedOcupacao[]> => {
  const where = buildCagedWhere(filters, {
    periodo: { kind: "mes" },
    byUf: true,
    byMunicipality: true,
  });
  const rows = await query<{
    cd_cbo: string;
    nm_cbo: string;
    saldo: NumericCell;
  }>(
    `SELECT cd_cbo, nm_cbo, SUM(saldo) AS saldo FROM ${CAGED_OCUPACAO_ROWS}
     WHERE ${where.sql} GROUP BY cd_cbo, nm_cbo
     ORDER BY SUM(saldo) DESC, nm_cbo LIMIT ${CAGED_OCUPACOES_LIMITE}`,
    where.params,
  );

  return rows.map((row) => ({
    codigo: row.cd_cbo,
    nome: row.nm_cbo,
    saldo: toNumber(row.saldo),
  }));
};

/**
 * Dados da aba Setor no mês filtrado: os setores com as seções CNAE de cada
 * um e as ocupações de maior saldo.
 *
 * @example await loadCagedSetor(queryDataDb, filters) // { setores: [{ nome: "Serviços", … }], ocupacoes: [{ nome: "Servente de Obras", saldo: 4925, … }] }
 */
export const loadCagedSetor = async (
  query: SqlQuery,
  filters: CagedFilters,
): Promise<CagedSetorData> => {
  const [secoes, ocupacoes] = await Promise.all([
    loadSecoes(query, filters),
    loadOcupacoes(query, filters),
  ]);

  return { setores: agruparSetores(secoes), ocupacoes };
};
