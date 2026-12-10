import {
  emptyNivelEtapa,
  loadNivelEtapa,
  type NivelEtapaData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import {
  emptyNivelInstrucaoGeral,
  loadNivelInstrucaoGeral,
  type NivelInstrucaoGeralData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import {
  emptyNivelInstrucaoSuperior,
  loadNivelInstrucaoSuperior,
  type NivelInstrucaoSuperiorData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import {
  NIVEL_VISAO_ETAPA,
  type NivelInstrucaoVisao,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import type { SqlQuery } from "@/features/panels/territorialSql";

// As abas do meio: etapas só com os cards comuns (sem as áreas do Superior).
export type NivelInstrucaoMeioVisao = "sem" | "fund" | "medio";

// A aba aberta e os dados dela.
export type NivelInstrucaoTab =
  | { visao: "geral"; data: NivelInstrucaoGeralData }
  | { visao: NivelInstrucaoMeioVisao; data: NivelEtapaData }
  | { visao: "superior"; data: NivelInstrucaoSuperiorData };

/**
 * Carrega só a aba aberta: uma aba não paga pelas consultas da outra, como
 * nas Unidades de Conservação (só o Superior consulta as áreas de formação).
 *
 * @example await loadNivelInstrucaoTab(queryDataDb, "medio", filters) // { visao: "medio", data }
 */
export const loadNivelInstrucaoTab = async (
  query: SqlQuery,
  visao: NivelInstrucaoVisao,
  filters: TerritorialFilters,
): Promise<NivelInstrucaoTab> => {
  if (visao === "geral") {
    return { visao, data: await loadNivelInstrucaoGeral(query, filters) };
  }
  if (visao === "superior") {
    return { visao, data: await loadNivelInstrucaoSuperior(query, filters) };
  }
  const nivel = NIVEL_VISAO_ETAPA[visao];

  return { visao, data: await loadNivelEtapa(query, nivel, filters) };
};

/**
 * A aba aberta sem dados: a página a usa quando a consulta falha (os cards
 * mostram "Tentar de novo") e o `loading.tsx` (os cards em esqueleto).
 *
 * @example emptyNivelInstrucaoTab("geral", filters).data.niveis // []
 */
export const emptyNivelInstrucaoTab = (
  visao: NivelInstrucaoVisao,
  filters: TerritorialFilters,
): NivelInstrucaoTab => {
  if (visao === "geral") {
    return { visao, data: emptyNivelInstrucaoGeral(filters) };
  }
  if (visao === "superior") {
    return { visao, data: emptyNivelInstrucaoSuperior(filters) };
  }

  return { visao, data: emptyNivelEtapa(filters) };
};
