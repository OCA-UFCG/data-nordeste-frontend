import type { NivelFaixaShares } from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import {
  loadNivelCorIdade,
  loadNivelEstados,
  loadNivelMapa,
  loadNivelResumo,
  loadNivelSerie,
  type NivelAno,
  type NivelEstado,
  type NivelMapaMunicipio,
  type NivelResumo,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoNivel";
import {
  AREA_VIEW,
  NIVEL_TERRITORY_VIEW,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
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

// Adultos com superior completo numa área de formação.
export type NivelArea = { area: string; total: number };

// `resumo` é null quando o recorte não tem adultos no ano. `serie` ignora o
// Ano (os três censos); `mapa` e `estados` ignoram Estado e Município (a área
// inteira, como no analfabetismo); os demais seguem todos os filtros.
// `areas` vem de outra tabela do Censo e não soma o `resumo.adultos`.
export type NivelInstrucaoSuperiorData = TerritorialSelection & {
  resumo: NivelResumo | null;
  serie: NivelAno[];
  mapa: NivelMapaMunicipio[];
  estados: NivelEstado[];
  corIdade: NivelFaixaShares[];
  areas: NivelArea[];
};

const SUPERIOR: NivelKey = "sup";

/**
 * Aba Ensino Superior sem dados: a página a usa quando a consulta falha, para
 * os cards mostrarem o erro com "Tentar de novo".
 *
 * @example emptyNivelInstrucaoSuperior(filters).resumo // null
 */
export const emptyNivelInstrucaoSuperior = (
  filters: TerritorialFilters,
): NivelInstrucaoSuperiorData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  mapa: [],
  estados: [],
  corIdade: [],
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
  const [resumo, serie, mapa, estados, corIdade, areas] = await Promise.all([
    loadNivelResumo(query, SUPERIOR, filters),
    loadNivelSerie(query, SUPERIOR, filters),
    loadNivelMapa(query, SUPERIOR, filters),
    loadNivelEstados(query, SUPERIOR, filters),
    loadNivelCorIdade(query, SUPERIOR, filters),
    loadAreas(query, filters),
  ]);

  return { ...selection, resumo, serie, mapa, estados, corIdade, areas };
};
