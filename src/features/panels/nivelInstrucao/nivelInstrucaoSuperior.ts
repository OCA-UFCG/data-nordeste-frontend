import {
  emptyNivelEtapa,
  loadNivelEtapaCards,
  type NivelEtapaData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import {
  AREA_VIEW,
  NIVEL_TERRITORY_VIEW,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { resolveTerritorialSelection } from "@/features/panels/territorialOptions";
import {
  buildTerritorialWhere,
  toNumber,
  type NumericCell,
  type SqlQuery,
} from "@/features/panels/territorialSql";

// Adultos com superior completo numa área de formação.
export type NivelArea = { area: string; total: number };

// A aba Ensino Superior é uma etapa (`NivelEtapaData`) com as áreas de
// formação. `areas` vem de outra tabela do Censo e não soma o
// `resumo.adultos`.
export type NivelInstrucaoSuperiorData = NivelEtapaData & {
  areas: NivelArea[];
};

/**
 * Aba Ensino Superior sem dados: a página a usa quando a consulta falha, para
 * os cards mostrarem o erro com "Tentar de novo".
 *
 * @example emptyNivelInstrucaoSuperior(filters).resumo // null
 */
export const emptyNivelInstrucaoSuperior = (
  filters: TerritorialFilters,
): NivelInstrucaoSuperiorData => ({
  ...emptyNivelEtapa(filters),
  areas: [],
});

// Da área com mais graduados para a com menos. Cada censo tem as suas
// categorias (9 em 2000 e 2010, 11 em 2022).
const loadAreas = async (
  query: SqlQuery,
  filters: TerritorialFilters,
): Promise<NivelArea[]> => {
  const where = buildTerritorialWhere(filters, {
    byYear: true,
    byMunicipality: true,
  });
  const rows = await query<{ area: string; total: NumericCell }>(
    `SELECT area_formacao AS area, SUM(total) AS total FROM ${AREA_VIEW}
     WHERE ${where.sql} AND area_formacao IS NOT NULL
     GROUP BY area_formacao HAVING SUM(total) > 0
     ORDER BY total DESC, area`,
    where.params,
  );

  return rows.map((row) => ({ area: row.area, total: toNumber(row.total) }));
};

/**
 * Aba Ensino Superior do painel de nível de instrução para os filtros da URL:
 * opções de Estado e Município, adultos com superior completo e a parte deles
 * no total, a série dos censos, o mapa, os estados, a divisão por faixa etária
 * em cada cor ou raça e as áreas de formação.
 *
 * @example await loadNivelInstrucaoSuperior(queryDataDb, { ano: 2022, area: "nordeste" })
 */
export const loadNivelInstrucaoSuperior = async (
  query: SqlQuery,
  requested: TerritorialFilters,
): Promise<NivelInstrucaoSuperiorData> => {
  const selection = await resolveTerritorialSelection(
    query,
    NIVEL_TERRITORY_VIEW,
    requested,
  );
  const { filters } = selection;
  const [cards, areas] = await Promise.all([
    loadNivelEtapaCards(query, "sup", filters),
    loadAreas(query, filters),
  ]);

  return { ...selection, ...cards, areas };
};
