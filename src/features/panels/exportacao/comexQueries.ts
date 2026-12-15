import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import type {
  ExportacaoAnoValor,
  ExportacaoMesValor,
  ExportacaoMunicipio,
  ExportacaoPais,
  ExportacaoSecaoOpcao,
  ExportacaoTotais,
} from "@/features/panels/exportacao/exportacaoPanel";
import type { ExportacaoGrupo } from "@/features/panels/exportacao/exportacaoRanking";
import {
  buildExportacaoWhere,
  type ExportacaoScope,
  comNomeSh4Corrigido,
} from "@/features/panels/exportacao/exportacaoRows";
import {
  mesesDoAno,
  type PeriodosMensais,
} from "@/features/panels/periodoMensal";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Consultas que a exportação e a importação dividem: as duas leem a mesma
// matview (`comexRows`), só muda a operação. `rows` é a subconsulta da
// operação (`EXPORTACAO_ROWS` ou `IMPORTACAO_ROWS`).

export type SomaRow = { fob: NumericCell; kg: NumericCell };

export const toTotais = (row?: SomaRow): ExportacaoTotais => ({
  fob: toNumber(row?.fob ?? null),
  kg: toNumber(row?.kg ?? null),
});

// Recorte completo do mês escolhido: área, UF, município e (nas abas Produto
// e Mercado) a seção.
export const doMes = (secao?: string): ExportacaoScope => ({
  periodo: { kind: "mes" },
  secao,
  byUf: true,
  byMunicipality: true,
});

export const loadTotais = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
  secao?: string,
) => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const [row] = await query<SomaRow>(
    `SELECT SUM(fob) AS fob, SUM(kg) AS kg
     FROM ${rows} WHERE ${where.sql}`,
    where.params,
  );

  return toTotais(row);
};

// IMPORTANT: a série anual e a fatia leem o mesmo mês em todos os anos, e as
// linhas de cada mês estão espalhadas pelos 459 MB da matview (ela não é
// ordenada por data). A frio, cada uma lê ~5 mil páginas soltas do disco e
// passa dos 15 s do pool (02/12/2026: 23 s para maio; 05/12/2026: 12,7 s para
// agosto com metade das páginas na memória); quente, leva ~140 ms. Com 40 s
// ela termina e entra no cache por 24 h, e o pré-carregamento do deploy já a
// faz no mês padrão. WARNING: a página espera por ela, e o Nginx do gamma
// corta em 60 s (`proxy_read_timeout` padrão); não suba sem medir. A correção
// de fato é no banco: gerar a matview ordenada por ano e mês.
export const MES_DE_CADA_ANO = { statementTimeoutMs: 40000 };

// O mês escolhido em cada ano da série ("outubro de cada ano"); ano sem o
// mês no banco fica sem coluna.
export const loadSerieAnual = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
  anos: readonly number[],
): Promise<ExportacaoAnoValor[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(),
    periodo: { kind: "mesDeCadaAno", anos },
  });
  const result = await query<{ ano: NumericCell; fob: NumericCell }>(
    `SELECT ano, SUM(fob) AS fob FROM ${rows}
     WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
    MES_DE_CADA_ANO,
  );

  return result.map((row) => ({
    ano: toNumber(row.ano),
    fob: toNumber(row.fob),
  }));
};

export const loadSerieMensal = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
): Promise<ExportacaoMesValor[]> => {
  const where = buildExportacaoWhere(filters, {
    ...doMes(filters.secao),
    periodo: { kind: "ano" },
  });
  const meses = await query<SomaRow & { ano_mes: NumericCell }>(
    `SELECT ano_mes, SUM(fob) AS fob, SUM(kg) AS kg FROM ${rows}
     WHERE ${where.sql} GROUP BY ano_mes ORDER BY ano_mes`,
    where.params,
  );

  return meses.map((row) => ({
    mes: toNumber(row.ano_mes) % 100,
    ...toTotais(row),
  }));
};

// Países de destino, com o código ISO numérico do mapa (o nome da SECEX é o
// mesmo na matview e na tabela de países).
export const loadPaises = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
  secao?: string,
): Promise<ExportacaoPais[]> => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const result = await query<{
    pais: string;
    iso: string | null;
    fob: NumericCell;
  }>(
    `SELECT x.pais, p.co_pais_ison3 AS iso, x.fob
     FROM (SELECT pais, SUM(fob) AS fob FROM ${rows}
       WHERE ${where.sql} GROUP BY pais) x
     LEFT JOIN eco_comercio_exterior.paises p ON p.no_pais_por = x.pais
     WHERE x.fob > 0 ORDER BY x.fob DESC, x.pais`,
    where.params,
  );

  return result.map((row) => ({
    nome: row.pais,
    iso: row.iso,
    fob: toNumber(row.fob),
  }));
};

// Soma de valor e peso por seção ou por produto (SH4) no recorte do mês.
export const loadGrupos = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
  coluna: "secao" | "produto",
  secao?: string,
  { nomesCorrigidos = false }: { nomesCorrigidos?: boolean } = {},
): Promise<ExportacaoGrupo[]> => {
  const where = buildExportacaoWhere(filters, doMes(secao));
  const soma = `SELECT ${coluna} AS nome, SUM(fob) AS fob, SUM(kg) AS kg
     FROM ${rows} WHERE ${where.sql} AND ${coluna} IS NOT NULL
     GROUP BY ${coluna}`;

  // `nomesCorrigidos`: só a exportação, por enquanto (feedback, 12/2026).
  const sql =
    nomesCorrigidos && coluna === "produto" ? comNomeSh4Corrigido(soma) : soma;
  const result = await query<SomaRow & { nome: string }>(sql, where.params);

  return result.map((row) => ({ nome: row.nome, ...toTotais(row) }));
};

// PERF: o mapa recebe todos os municípios da área da Sudene, sem recorte: os
// valores só mudam com ano, mês e seção, e a malha não é refeita a cada
// filtro de lugar (como no destino do lixo).
export const loadMunicipios = async (
  query: SqlQuery,
  rows: string,
  filters: ExportacaoFilters,
): Promise<ExportacaoMunicipio[]> => {
  const where = buildExportacaoWhere(
    { ...filters, area: "sudene" },
    { ...doMes(filters.secao), byUf: false, byMunicipality: false },
  );
  const result = await query<{
    cd_mun: string;
    sigla_uf: string;
    fob: NumericCell;
  }>(
    `SELECT cd_mun, sigla_uf, SUM(fob) AS fob FROM ${rows}
     WHERE ${where.sql} GROUP BY cd_mun, sigla_uf HAVING SUM(fob) > 0`,
    where.params,
  );

  return result.map((row) => ({
    code: row.cd_mun,
    uf: row.sigla_uf,
    fob: toNumber(row.fob),
  }));
};

// Anos com o mês escolhido, do mais antigo ao mais recente (eixo das séries).
export const anosComMes = (periodos: PeriodosMensais, mes: number): number[] =>
  [...periodos.anos]
    .filter((ano) => mesesDoAno(periodos, ano).includes(mes))
    .sort((a, b) => a - b);

// O nome da seção escolhida (o que a matview guarda), pelo código romano da
// URL; código desconhecido sai do filtro.
export const resolveSecao = (
  filters: ExportacaoFilters,
  secoes: readonly ExportacaoSecaoOpcao[],
) => secoes.find((item) => item.codigo === filters.secao)?.nome;
