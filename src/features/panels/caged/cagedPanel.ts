import {
  type CagedDemografia,
  loadCagedDemografia,
} from "@/features/panels/caged/cagedDemografia";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  buildCagedWhere,
  CAGED_MUNICIPIOS,
  CAGED_ROWS,
} from "@/features/panels/caged/cagedRows";
import {
  type CagedSetorData,
  loadCagedSetor,
} from "@/features/panels/caged/cagedSetor";
import {
  mesesDoAno,
  type PeriodosMensais,
} from "@/features/panels/periodoMensal";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

export type CagedMes = {
  mes: number;
  admissoes: number;
  desligamentos: number;
  saldo: number;
};

export type CagedEstado = { sigla: string; nome: string; saldo: number };

// `dezembroAnterior`: saldo de dezembro do ano anterior, para a variação de
// janeiro; null quando o banco não tem esse dezembro.
// `estados`: já recortados pelas UFs filtradas, do maior saldo para o menor.
// `saldoArea`: soma de todas as UFs da área no mês, o divisor do ranking
// percentual (o filtro de Estado não o muda).
export type CagedGeral = {
  serie: CagedMes[];
  dezembroAnterior: number | null;
  estados: CagedEstado[];
  saldoArea: number;
};

export type CagedPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: CagedFilters;
  periodos: PeriodosMensais;
  geral: CagedGeral;
  setor: CagedSetorData;
  demografia: CagedDemografia;
};

type CagedMesRow = {
  mes: NumericCell;
  admissoes: NumericCell;
  desligamentos: NumericCell;
  saldo: NumericCell;
};

type CagedEstadoRow = {
  sigla_uf: string;
  estado_uf: string;
  saldo: NumericCell;
};

const toCagedMes = (row: CagedMesRow): CagedMes => ({
  mes: toNumber(row.mes),
  admissoes: toNumber(row.admissoes),
  desligamentos: toNumber(row.desligamentos),
  saldo: toNumber(row.saldo),
});

// O `GROUP BY mes` não devolve o mês sem linha no recorte (um município sem
// movimentação em maio): sem este zero, os gráficos ligavam abril a junho.
const completarMeses = (
  serie: readonly CagedMes[],
  meses: readonly number[],
): CagedMes[] =>
  meses.map(
    (mes) =>
      serie.find((linha) => linha.mes === mes) ?? {
        mes,
        admissoes: 0,
        desligamentos: 0,
        saldo: 0,
      },
  );

// Série mensal do ano escolhido, com o recorte completo (área, UF, município).
const loadSerie = async (
  query: SqlQuery,
  filters: CagedFilters,
  periodos: PeriodosMensais,
): Promise<CagedMes[]> => {
  const where = buildCagedWhere(filters, {
    periodo: { kind: "ano" },
    byUf: true,
    byMunicipality: true,
  });
  const rows = await query<CagedMesRow>(
    `SELECT mes, SUM(admissoes) AS admissoes,
       SUM(desligamentos) AS desligamentos, SUM(saldo) AS saldo
     FROM ${CAGED_ROWS} WHERE ${where.sql} GROUP BY mes ORDER BY mes`,
    where.params,
  );

  return completarMeses(
    rows.map(toCagedMes),
    mesesDoAno(periodos, filters.ano),
  );
};

// Saldo de dezembro do ano anterior, para a variação de janeiro; null, sem
// consulta, quando o banco não tem esse dezembro (janeiro de 2025).
const loadDezembroAnterior = async (
  query: SqlQuery,
  filters: CagedFilters,
  periodos: PeriodosMensais,
): Promise<number | null> => {
  const ano = filters.ano - 1;
  if (!periodos.meses[ano]?.includes(12)) return null;
  const where = buildCagedWhere(filters, {
    periodo: { kind: "anoMes", ano, mes: 12 },
    byUf: true,
    byMunicipality: true,
  });
  const [row] = await query<{ saldo_dezembro: NumericCell }>(
    `SELECT SUM(saldo) AS saldo_dezembro FROM ${CAGED_ROWS}
     WHERE ${where.sql}`,
    where.params,
  );

  return toNumber(row?.saldo_dezembro ?? null);
};

// Saldo de cada UF da área no mês, sem UF e sem município: a soma é o
// divisor do ranking percentual, e o ranking ignora o município (como o
// `geralEstados` da Exportação).
const loadEstados = async (
  query: SqlQuery,
  filters: CagedFilters,
): Promise<CagedEstado[]> => {
  const where = buildCagedWhere(filters, {
    periodo: { kind: "mes" },
    byUf: false,
    byMunicipality: false,
  });
  const rows = await query<CagedEstadoRow>(
    `SELECT sigla_uf, estado_uf, SUM(saldo) AS saldo FROM ${CAGED_ROWS}
     WHERE ${where.sql} GROUP BY sigla_uf, estado_uf`,
    where.params,
  );

  return rows.map((row) => ({
    sigla: row.sigla_uf,
    nome: row.estado_uf,
    saldo: toNumber(row.saldo),
  }));
};

// Os estados do ranking: os das UFs filtradas (todos, sem filtro), do maior
// saldo para o menor.
const rankEstados = (
  estados: readonly CagedEstado[],
  ufs?: readonly string[],
): CagedEstado[] =>
  estados
    .filter((estado) => !ufs?.length || ufs.includes(estado.sigla))
    .sort((a, b) => b.saldo - a.saldo);

const loadGeral = async (
  query: SqlQuery,
  filters: CagedFilters,
  periodos: PeriodosMensais,
): Promise<CagedGeral> => {
  const [serie, dezembroAnterior, estados] = await Promise.all([
    loadSerie(query, filters, periodos),
    loadDezembroAnterior(query, filters, periodos),
    loadEstados(query, filters),
  ]);

  return {
    serie,
    dezembroAnterior,
    estados: rankEstados(estados, filters.uf),
    saldoArea: estados.reduce((total, estado) => total + estado.saldo, 0),
  };
};

// As três abas consultam em paralelo: cada uma lê a sua view agregada.
const loadAbas = async (
  query: SqlQuery,
  filters: CagedFilters,
  periodos: PeriodosMensais,
) => {
  const [geral, setor, demografia] = await Promise.all([
    loadGeral(query, filters, periodos),
    loadCagedSetor(query, filters),
    loadCagedDemografia(query, filters),
  ]);

  return { geral, setor, demografia };
};

/**
 * Painel do CAGED: a carga de um filtro traz os dados de todas as abas
 * (trocar de aba não consulta o banco, como na Exportação).
 *
 * @example await loadCagedPanel(queryDataDb, filters, periodos) // { geral: { serie: [{ mes: 1, saldo: 11013, … }, …], saldoArea: 59356, … }, … }
 */
export const loadCagedPanel = async (
  query: SqlQuery,
  requested: CagedFilters,
  periodos: PeriodosMensais,
): Promise<CagedPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    CAGED_MUNICIPIOS,
    requested,
  );
  const filters: CagedFilters = { ...requested, ...selection.filters };

  return {
    ...selection,
    filters,
    periodos,
    ...(await loadAbas(query, filters, periodos)),
  };
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyCagedPanel(filters, periodos).geral.serie // []
 */
export const emptyCagedPanel = (
  filters: CagedFilters,
  periodos: PeriodosMensais,
): CagedPanelData => ({
  filters,
  periodos,
  ufs: [],
  municipios: [],
  geral: { serie: [], dezembroAnterior: null, estados: [], saldoArea: 0 },
  setor: { setores: [], ocupacoes: [] },
  demografia: {
    perfil: {
      sexo: { feminino: null, masculino: null },
      escolaridade: [],
      faixaEtaria: [],
      racaCor: [],
    },
    municipios: [],
  },
});
