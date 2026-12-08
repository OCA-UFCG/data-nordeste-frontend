"use client";

import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import type {
  PanelCardState,
  PanelLoadRequest,
} from "@/features/panels/panelCardState";
import { NIVEL_INSTRUCAO_YEAR_RANGE } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { NivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import { buildNivelInstrucaoSearch } from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

export type NivelInstrucaoTabVisao = NivelInstrucaoTab["visao"];

// IMPORTANT: a URL dos filtros leva o `?visao=` da aba aberta; sem ele, trocar
// um filtro numa aba de etapa voltava para a Geral. Funções de módulo: o
// `useTerritorialPanel` pede um `buildSearch` estável.
const SEARCH_BY_VISAO: Record<
  NivelInstrucaoTabVisao,
  (filters: TerritorialFilters) => string
> = {
  geral: (filters) => buildNivelInstrucaoSearch(filters, "geral"),
  sem: (filters) => buildNivelInstrucaoSearch(filters, "sem"),
  fund: (filters) => buildNivelInstrucaoSearch(filters, "fund"),
  medio: (filters) => buildNivelInstrucaoSearch(filters, "medio"),
  superior: (filters) => buildNivelInstrucaoSearch(filters, "superior"),
};

type NivelInstrucaoPanelOptions<Card extends string> = {
  visao: NivelInstrucaoTabVisao;
  failed: boolean;
  loading: boolean;
  loadingStates: Record<Card, PanelCardState>;
  resolveStates: (
    status: PanelLoadRequest<TerritorialFilters>,
    current: TerritorialFilters,
  ) => Record<Card, PanelCardState>;
};

/**
 * Filtros de uma aba do nível de instrução: o `useTerritorialPanel` de todo
 * painel territorial, com os anos dos censos e a aba aberta na URL.
 *
 * @example const panel = useNivelInstrucaoPanel(data.filters, { visao: "superior", failed, loading, loadingStates, resolveStates: resolveNivelSuperiorCardStates });
 */
export const useNivelInstrucaoPanel = <Card extends string>(
  current: TerritorialFilters,
  { visao, ...options }: NivelInstrucaoPanelOptions<Card>,
) =>
  useTerritorialPanel(current, {
    ...options,
    range: NIVEL_INSTRUCAO_YEAR_RANGE,
    buildSearch: SEARCH_BY_VISAO[visao],
  });
