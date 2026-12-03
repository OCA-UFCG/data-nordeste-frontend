import type { ChartPoint } from "@/features/panels/chartBase";
import {
  loadPibComposicao,
  type PibComposicao,
} from "@/features/panels/pib/pibComposicao";
import { PIB_VIEW } from "@/features/panels/pib/pibView";
import type {
  TerritorialFilters,
  YearRange,
} from "@/features/panels/territorialFilters";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import {
  buildTerritorialWhere,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

export const PIB_YEAR_RANGE: YearRange = { first: 2010, last: 2023 };

export type PibYearPoint = { ano: number; pib: number; perCapita: number };

export type PibPanelData = TerritorialSelection & {
  serie: PibYearPoint[];
  vab: ChartPoint[] | null;
  atividades: ChartPoint[];

  // Último ano com VAB no banco (o IBGE publica o setorial depois do PIB).
  vabLastYear: number | null;

  // Para o "Veja análise": VAB e atividades no ano do filtro ou no último
  // com VAB (ver loadPibComposicao).
  composicao: PibComposicao | null;
};

/**
 * Sem VAB nem atividades no ano: os cards de setor trocam as barras pelo aviso.
 *
 * @example lacksPibSectorData({ vab: null, atividades: [] }) // true
 */
export const lacksPibSectorData = (
  data: Pick<PibPanelData, "vab" | "atividades">,
): boolean => data.vab === null && data.atividades.length === 0;

/**
 * Anos da série que ainda não têm VAB (posteriores a `vabLastYear`), para o
 * aviso dos cards de setor.
 *
 * @example listPibYearsWithoutVab({ serie, vabLastYear: 2021 }) // [2022, 2023]
 */
export const listPibYearsWithoutVab = (
  data: Pick<PibPanelData, "serie" | "vabLastYear">,
): number[] =>
  data.serie
    .map((point) => point.ano)
    .filter((ano) => data.vabLastYear === null || ano > data.vabLastYear);

/**
 * Painel sem dados: a página o usa quando a consulta falha, para os cards
 * mostrarem o erro com "Tentar de novo" no lugar dos gráficos.
 *
 * @example emptyPibPanel(filters).serie // []
 */
export const emptyPibPanel = (filters: TerritorialFilters): PibPanelData => ({
  filters,
  ufs: [],
  municipios: [],
  serie: [],
  vab: null,
  atividades: [],
  vabLastYear: null,
  composicao: null,
});

const loadSerie = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = buildTerritorialWhere(filters, {
    byYear: false,
    byMunicipality: true,
  });
  const rows = await query<{
    ano: number;
    pib: NumericCell;
    per_capita: NumericCell;
  }>(
    `SELECT ano, SUM(pib_total) AS pib,
       SUM(pib_total) FILTER (WHERE pib_per_capita > 0)
         / NULLIF(SUM(pib_total / pib_per_capita) FILTER (WHERE pib_per_capita > 0), 0)
         AS per_capita
     FROM ${PIB_VIEW} WHERE ${where.sql} GROUP BY ano ORDER BY ano`,
    where.params,
  );

  return rows.map((row) => ({
    ano: row.ano,
    pib: toNumber(row.pib),
    perCapita: toNumber(row.per_capita),
  }));
};

const VAB_SECTORS = [
  { column: "vab_agropecuaria", label: "Agropecuária" },
  { column: "vab_industria", label: "Indústria" },
  { column: "vab_adm_publica", label: "Administração Pública" },
  { column: "vab_servicos", label: "Serviços" },
] as const;

const loadVab = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const sums = VAB_SECTORS.map(
    ({ column }) => `SUM(${column}) AS ${column}`,
  ).join(", ");
  const [row] = await query<Record<string, NumericCell>>(
    `SELECT ${sums} FROM ${PIB_VIEW} WHERE ${where.sql}`,
    where.params,
  );

  if (!row || row.vab_servicos === null) return null;

  // Colunas de VAB estão em R$ mil.
  return VAB_SECTORS.map(({ column, label }) => ({
    label,
    value: toNumber(row[column]) * 1000,
  })).sort((a, b) => b.value - a.value);
};

const loadAtividades = async (query: SqlQuery, filters: TerritorialFilters) => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const rows = await query<{ atividade: string; participacao: NumericCell }>(
    `SELECT atividade_maior_vab AS atividade,
       100.0 * SUM(vab_setor_maior) / NULLIF(SUM(SUM(pib)) OVER (), 0) AS participacao
     FROM ${PIB_VIEW} WHERE ${where.sql} AND atividade_maior_vab IS NOT NULL
     GROUP BY atividade_maior_vab ORDER BY participacao DESC`,
    where.params,
  );

  return rows.map((row) => ({
    label: row.atividade,
    value: toNumber(row.participacao),
  }));
};

// Sem filtro de território: o IBGE publica o VAB de todos os municípios juntos.
const loadVabLastYear = async (query: SqlQuery) => {
  const [row] = await query<{ ano: NumericCell }>(
    `SELECT MAX(ano) AS ano FROM ${PIB_VIEW} WHERE vab_servicos IS NOT NULL`,
    [],
  );

  const ano = row?.ano ?? null;

  return ano === null ? null : toNumber(ano);
};

// A composição do texto depende do último ano com VAB; as duas consultas vão
// em sequência, em paralelo com o resto do painel.
const loadSectorYear = async (query: SqlQuery, filters: TerritorialFilters) => {
  const vabLastYear = await loadVabLastYear(query);
  const composicao = await loadPibComposicao(query, filters, vabLastYear);

  return { vabLastYear, composicao };
};

export const loadPibPanel = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<PibPanelData> => {
  const selection = await resolveTerritorialSelection(
    query,
    PIB_VIEW,
    requested,
  );
  const { filters } = selection;
  const [serie, vab, atividades, sectorYear] = await Promise.all([
    loadSerie(query, filters),
    loadVab(query, filters),
    loadAtividades(query, filters),
    loadSectorYear(query, filters),
  ]);

  return { ...selection, serie, vab, atividades, ...sectorYear };
};
