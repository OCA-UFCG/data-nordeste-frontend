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
  NIVEL_TERRITORY_VIEW,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import {
  resolveTerritorialSelection,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import type { SqlQuery } from "@/features/panels/territorialSql";

// Uma "etapa" é a aba de um nível (Sem Instrução, Ensino Fundamental, Ensino
// Médio e Ensino Superior), em oposição à Geral: os mesmos cards, com a coluna
// do nível trocada.

// Os adultos de cada etapa, como a análise os escreve no meio da frase ("o
// Nordeste tinha 10.208.364 adultos com ensino médio completo"); os títulos
// dos cards partem daqui. INTENTIONAL: "sem instrução ou fundamental
// incompleto" por inteiro, mesmo onde o Figma diz só "sem instrução": a
// coluna `sem_instrucao_fund_incomp` junta os dois grupos (decisão de
// 08/12/2026).
export const NIVEL_ETAPA_ADULTOS: Record<NivelKey, string> = {
  sem: "adultos sem instrução ou fundamental incompleto",
  fund: "adultos com fundamental completo",
  medio: "adultos com ensino médio completo",
  sup: "adultos com ensino superior completo",
};

// O que os cards de uma etapa mostram.
export type NivelEtapaCards = {
  resumo: NivelResumo | null;
  serie: NivelAno[];
  mapa: NivelMapaMunicipio[];
  estados: NivelEstado[];
  corIdade: NivelFaixaShares[];
};

// `resumo` é null quando o recorte não tem adultos no ano. `serie` ignora o
// Ano (os três censos); `mapa` e `estados` ignoram Estado e Município (a área
// inteira, como no analfabetismo); os demais seguem todos os filtros.
export type NivelEtapaData = TerritorialSelection & NivelEtapaCards;

/**
 * Aba de etapa sem dados: a página a usa quando a consulta falha, para os
 * cards mostrarem o erro com "Tentar de novo".
 *
 * @example emptyNivelEtapa(filters).resumo // null
 */
export const emptyNivelEtapa = (
  filters: TerritorialFilters,
): NivelEtapaData => ({
  filters,
  ufs: [],
  municipios: [],
  resumo: null,
  serie: [],
  mapa: [],
  estados: [],
  corIdade: [],
});

/**
 * As cinco consultas dos cards de uma etapa, em paralelo, com os filtros já
 * resolvidos. O Superior as roda junto com as áreas de formação, numa só
 * rodada.
 *
 * @example await loadNivelEtapaCards(queryDataDb, "medio", filters) // { resumo, serie, mapa, estados, corIdade }
 */
export const loadNivelEtapaCards = async (
  query: SqlQuery,
  nivel: NivelKey,
  filters: TerritorialFilters,
): Promise<NivelEtapaCards> => {
  const [resumo, serie, mapa, estados, corIdade] = await Promise.all([
    loadNivelResumo(query, nivel, filters),
    loadNivelSerie(query, nivel, filters),
    loadNivelMapa(query, nivel, filters),
    loadNivelEstados(query, nivel, filters),
    loadNivelCorIdade(query, nivel, filters),
  ]);

  return { resumo, serie, mapa, estados, corIdade };
};

/**
 * Aba de uma etapa para os filtros da URL: opções de Estado e Município,
 * adultos com o nível e a parte deles no total, a série dos censos, o mapa,
 * os estados e a divisão por faixa etária em cada cor ou raça.
 *
 * @example await loadNivelEtapa(queryDataDb, "medio", { ano: 2022, area: "nordeste" })
 */
export const loadNivelEtapa = async (
  query: SqlQuery,
  nivel: NivelKey,
  requested: TerritorialFilters,
): Promise<NivelEtapaData> => {
  const selection = await resolveTerritorialSelection(
    query,
    NIVEL_TERRITORY_VIEW,
    requested,
  );
  const cards = await loadNivelEtapaCards(query, nivel, selection.filters);

  return { ...selection, ...cards };
};
