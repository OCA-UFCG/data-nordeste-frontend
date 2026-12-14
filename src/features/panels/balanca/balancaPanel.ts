import type { BalancaFilters } from "@/features/panels/balanca/balancaFilters";
import {
  BALANCA_MUNICIPIOS,
  BALANCA_ROWS,
  type BalancaScope,
  buildBalancaWhere,
} from "@/features/panels/balanca/balancaRows";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import { loadOptionalCard } from "@/features/panels/optionalCardQuery";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Valor FOB (US$) exportado e importado num período.
export type BalancaValores = { exportacao: number; importacao: number };

export type BalancaMes = BalancaValores & { mes: number };

export type BalancaAno = BalancaValores & { ano: number };

// Corrente comercial do município no mês (exportação + importação).
export type BalancaMunicipio = { code: string; uf: string; corrente: number };

export type BalancaPanelData = Omit<TerritorialSelection, "filters"> & {
  filters: BalancaFilters;
  periodos: PeriodosMensais;
  totais: BalancaValores;
  serieMensal: BalancaMes[];

  // null: a consulta estourou o tempo (ver `loadOptionalCard`).
  serieAnual: BalancaAno[] | null;

  // O mapa (o `municipios` da seleção são as opções do filtro).
  mapa: BalancaMunicipio[];
};

/**
 * Saldo da balança comercial: exportações menos importações.
 *
 * @example saldoComercial({ exportacao: 3e9, importacao: 2.9e9 }) // 1e8
 */
export const saldoComercial = ({
  exportacao,
  importacao,
}: BalancaValores): number => exportacao - importacao;

/**
 * Corrente comercial: exportações mais importações.
 *
 * @example correnteComercial({ exportacao: 3e9, importacao: 2.9e9 }) // 5.9e9
 */
export const correnteComercial = ({
  exportacao,
  importacao,
}: BalancaValores): number => exportacao + importacao;

// As duas operações numa linha só, por grupo.
const SOMAS = `SUM(fob) FILTER (WHERE tipo = 'Exportação') AS exportacao,
    SUM(fob) FILTER (WHERE tipo = 'Importação') AS importacao`;

type SomasRow = { exportacao: NumericCell; importacao: NumericCell };

const toValores = (row?: SomasRow): BalancaValores => ({
  exportacao: toNumber(row?.exportacao ?? null),
  importacao: toNumber(row?.importacao ?? null),
});

const noLugar = (periodo: BalancaScope["periodo"]): BalancaScope => ({
  periodo,
  byPlace: true,
});

const loadTotais = async (query: SqlQuery, filters: BalancaFilters) => {
  const where = buildBalancaWhere(filters, noLugar("mes"));
  const [row] = await query<SomasRow>(
    `SELECT ${SOMAS} FROM ${BALANCA_ROWS} WHERE ${where.sql}`,
    where.params,
  );

  return toValores(row);
};

const loadSerieMensal = async (
  query: SqlQuery,
  filters: BalancaFilters,
): Promise<BalancaMes[]> => {
  const where = buildBalancaWhere(filters, noLugar("ano"));
  const rows = await query<SomasRow & { ano_mes: NumericCell }>(
    `SELECT ano_mes, ${SOMAS} FROM ${BALANCA_ROWS}
     WHERE ${where.sql} GROUP BY ano_mes ORDER BY ano_mes`,
    where.params,
  );

  return rows.map((row) => ({
    mes: toNumber(row.ano_mes) % 100,
    ...toValores(row),
  }));
};

// Todos os anos, inteiros (o último, até o mês mais recente com dado).
// WARNING: varre a matview inteira; a frio passa do statement_timeout do
// gamma, por isso entra por `loadOptionalCard`.
const loadSerieAnual = async (
  query: SqlQuery,
  filters: BalancaFilters,
): Promise<BalancaAno[]> => {
  const where = buildBalancaWhere(filters, noLugar("todos"));
  const rows = await query<SomasRow & { ano: NumericCell }>(
    `SELECT ano, ${SOMAS} FROM ${BALANCA_ROWS}
     WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({ ano: toNumber(row.ano), ...toValores(row) }));
};

// PERF: o mapa recebe todos os municípios da área da Sudene, sem recorte de
// lugar (como no mapa da exportação): só muda com ano e mês.
// IMPORTANT: parte de todos os municípios da área, não da matview. Município
// sem operação no mês não tem linha nela e aparecia "Sem dado"; sem comércio
// exterior, a corrente é US$ 0, como no Power BI (feedback do Higor e do
// Nathan, 11/12/2026). Antes, `HAVING SUM(fob) > 0` também tirava os zeros.
const loadMunicipios = async (
  query: SqlQuery,
  filters: BalancaFilters,
): Promise<BalancaMunicipio[]> => {
  const where = buildBalancaWhere(
    { ...filters, area: "sudene" },
    { periodo: "mes", byPlace: false },
  );
  const rows = await query<{
    cd_mun: string;
    sigla_uf: string;
    corrente: NumericCell;
  }>(
    `SELECT a.cd_mun, mu.sg_uf AS sigla_uf,
       COALESCE(somas.corrente, 0) AS corrente
     FROM eco_comercio_exterior.areadeinteresse a
     JOIN eco_comercio_exterior.municipios mu ON mu.co_mun = a.cd_mun
     LEFT JOIN (SELECT cd_mun, SUM(fob) AS corrente FROM ${BALANCA_ROWS}
       WHERE ${where.sql} GROUP BY cd_mun) somas ON somas.cd_mun = a.cd_mun
     WHERE a.sudene = 'Sim'`,
    where.params,
  );

  return rows.map((row) => ({
    code: row.cd_mun,
    uf: row.sigla_uf,
    corrente: toNumber(row.corrente),
  }));
};

/**
 * Painel Exportação vs. Importação: números do mês, séries mensal (do ano) e
 * anual (todos os anos) e o mapa da corrente comercial por município.
 *
 * @example await loadBalancaPanel(queryDataDb, filters, periodos) // { totais: { exportacao: 3.01e9, importacao: 2.87e9 }, ... }
 */
export const loadBalancaPanel = async (
  query: SqlQuery,
  requested: BalancaFilters,
  periodos: PeriodosMensais,
): Promise<BalancaPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    BALANCA_MUNICIPIOS,
    requested,
  );
  const filters: BalancaFilters = { ...requested, ...selection.filters };
  const [totais, serieMensal, serieAnual, mapa] = await Promise.all([
    loadTotais(query, filters),
    loadSerieMensal(query, filters),
    loadOptionalCard("balanca", "serieAnual", loadSerieAnual(query, filters)),
    loadMunicipios(query, filters),
  ]);

  return {
    ...selection,
    filters,
    periodos,
    totais,
    serieMensal,
    serieAnual,
    mapa,
  };
};

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo".
 *
 * @example emptyBalancaPanel(filters, periodos).serieMensal // []
 */
export const emptyBalancaPanel = (
  filters: BalancaFilters,
  periodos: PeriodosMensais,
): BalancaPanelData => ({
  filters,
  periodos,
  ufs: [],
  municipios: [],
  totais: { exportacao: 0, importacao: 0 },
  serieMensal: [],
  serieAnual: [],
  mapa: [],
});
