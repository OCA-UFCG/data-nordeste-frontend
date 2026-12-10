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
import type { NivelInstrucaoVisao } from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import type { SqlQuery } from "@/features/panels/territorialSql";

// A aba aberta e os dados dela. Só Geral e Ensino Superior têm conteúdo; as
// abas desabilitadas nunca chegam aqui (`parseNivelInstrucaoVisao`).
export type NivelInstrucaoTab =
  | { visao: "geral"; data: NivelInstrucaoGeralData }
  | { visao: "superior"; data: NivelInstrucaoSuperiorData };

/**
 * Carrega só a aba aberta: uma aba não paga pelas consultas da outra, como
 * nas Unidades de Conservação. Visão sem conteúdo cai na Geral.
 *
 * @example await loadNivelInstrucaoTab(queryDataDb, "superior", filters) // { visao: "superior", data }
 */
export const loadNivelInstrucaoTab = async (
  query: SqlQuery,
  visao: NivelInstrucaoVisao,
  filters: TerritorialFilters,
): Promise<NivelInstrucaoTab> =>
  visao === "superior"
    ? { visao, data: await loadNivelInstrucaoSuperior(query, filters) }
    : { visao: "geral", data: await loadNivelInstrucaoGeral(query, filters) };

/**
 * A aba aberta sem dados: a página a usa quando a consulta falha (os cards
 * mostram "Tentar de novo") e o `loading.tsx` (os cards em esqueleto).
 *
 * @example emptyNivelInstrucaoTab("geral", filters).data.niveis // []
 */
export const emptyNivelInstrucaoTab = (
  visao: NivelInstrucaoVisao,
  filters: TerritorialFilters,
): NivelInstrucaoTab =>
  visao === "superior"
    ? { visao, data: emptyNivelInstrucaoSuperior(filters) }
    : { visao: "geral", data: emptyNivelInstrucaoGeral(filters) };
