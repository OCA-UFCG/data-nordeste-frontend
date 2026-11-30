"use client";

import { useCallback } from "react";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import type {
  PanelCardState,
  PanelLoadRequest,
} from "@/features/panels/panelCardState";
import {
  buildTerritorialSearch,
  defaultTerritorialFilters,
  type TerritorialFilters,
  type YearRange,
} from "@/features/panels/territorialFilters";

export type TerritorialPanelOptions<Card extends string> = {
  range: YearRange;
  failed: boolean;

  // `loading.tsx`: todos os cards em esqueleto (`loadingStates`).
  loading: boolean;
  loadingStates: Record<Card, PanelCardState>;
  resolveStates: (
    status: PanelLoadRequest<TerritorialFilters>,
    current: TerritorialFilters,
  ) => Record<Card, PanelCardState>;
};

/**
 * O que todo painel territorial do protótipo faz com os filtros: navega pela
 * URL, mostra o pedido na hora (seleção otimista), esmaece só os cards cujo
 * dado muda, tenta de novo depois de um erro e volta ao padrão no "Limpar".
 *
 * @example const panel = useTerritorialPanel(data.filters, { range: SAUDE_YEAR_RANGE, failed, loading, loadingStates, resolveStates: resolveSaudeCardStates });
 */
export const useTerritorialPanel = <Card extends string>(
  current: TerritorialFilters,
  options: TerritorialPanelOptions<Card>,
) => {
  const { range, failed, loading } = options;

  // WHY useCallback: `usePanelNavigation` refaz o `applyFilters` quando o
  // `buildSearch` muda; uma função nova a cada render o refaria sempre.
  const buildSearch = useCallback(
    (filters: TerritorialFilters) => buildTerritorialSearch(filters, range),
    [range],
  );
  const { isPending, pathname, applyFilters } = usePanelNavigation(buildSearch);
  const { retrying, retry } = useProtoRetry();
  const { pending, selection, request } = usePendingFilters(
    current,
    applyFilters,
    isPending,
  );
  const states = loading
    ? options.loadingStates
    : options.resolveStates({ failed, retrying, pending }, current);
  const reset = () => request(defaultTerritorialFilters(range));

  return { pathname, retry, selection, request, states, reset };
};
