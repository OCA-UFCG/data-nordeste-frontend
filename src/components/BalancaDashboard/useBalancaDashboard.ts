"use client";

import { useCallback } from "react";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import {
  allBalancaCards,
  resolveBalancaCardStates,
  withMissingBalancaCards,
} from "@/features/panels/balanca/balancaCardState";
import {
  type BalancaFilters,
  buildBalancaSearch,
  defaultBalancaFilters,
} from "@/features/panels/balanca/balancaFilters";
import type { BalancaPanelData } from "@/features/panels/balanca/balancaPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

/**
 * Estado do painel da balança comercial: filtros pedidos, estado de cada card
 * e as ações. `loading`: o `loading.tsx`, com todos os cards em esqueleto.
 *
 * @example const dashboard = useBalancaDashboard(panel, false, false);
 */
export const useBalancaDashboard = (
  data: BalancaPanelData,
  failed: boolean,
  loading: boolean,
) => {
  const { periodos } = data;
  const buildSearch = useCallback(
    (filters: BalancaFilters) => buildBalancaSearch(filters, periodos),
    [periodos],
  );
  const navigation = usePanelNavigation(buildSearch);
  const { retrying, retry } = useProtoRetry();
  const filters = usePendingFilters(
    data.filters,
    navigation.applyFilters,
    navigation.isPending,
  );
  const { selection } = filters;
  const states = loading
    ? allBalancaCards("loading")
    : withMissingBalancaCards(
        resolveBalancaCardStates(
          { failed, retrying, pending: filters.pending },
          data.filters,
        ),
        data,
      );

  return {
    selection,
    states,
    retry,
    pathname: navigation.pathname,
    share: buildSearch(data.filters),
    changeFilters: filters.request,

    // A barra territorial devolve só os campos dela; o mês fica.
    changeTerritorial: (next: TerritorialFilters) =>
      filters.request({ ...selection, ...next }),
    reset: () => filters.request(defaultBalancaFilters(periodos)),
  };
};

export type BalancaDashboardModel = ReturnType<typeof useBalancaDashboard>;
