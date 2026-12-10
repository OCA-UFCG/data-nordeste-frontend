"use client";

import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import { useServerTab } from "@/components/ProtoPanel/useServerTab";
import {
  allFneCards,
  resolveFneCardStates,
} from "@/features/panels/fne/fneCardState";
import {
  buildFneSearch,
  DEFAULT_FNE_FILTERS,
  type FneFilters,
  type FneVisao,
} from "@/features/panels/fne/fneFilters";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";

/**
 * Estado do painel do FNE: aba aberta, filtros pedidos, estado de cada card e
 * as ações. Filtrar leva a aba aberta para a URL; trocar de aba não consulta o
 * banco (as duas métricas vêm na mesma carga), só reescreve `?visao=`.
 * `loading`: o `loading.tsx`, com todos os cards em esqueleto.
 *
 * @example const dashboard = useFneDashboard(panel, false, false);
 */
export const useFneDashboard = (
  data: FnePanelData,
  failed: boolean,
  loading: boolean,
) => {
  const navigation = usePanelNavigation(buildFneSearch);
  const { retrying, retry } = useProtoRetry();
  const filters = usePendingFilters(
    data.filters,
    navigation.applyFilters,
    navigation.isPending,
  );
  const [tab, setTab] = useServerTab<FneVisao>(data.filters.visao);
  const { selection } = filters;
  const changeFilters = (next: FneFilters) =>
    filters.request({ ...next, visao: tab });
  const selectTab = (visao: FneVisao) => {
    if (visao === tab) return;
    setTab(visao);
    window.history.replaceState(
      null,
      "",
      `${navigation.pathname}${buildFneSearch({ ...selection, visao })}`,
    );
  };

  return {
    tab,
    selectTab,
    selection,
    states: loading
      ? allFneCards("loading")
      : resolveFneCardStates(
          { failed, retrying, pending: filters.pending },
          data.filters,
        ),
    retry,
    pathname: navigation.pathname,
    share: buildFneSearch({ ...data.filters, visao: tab }),
    changeFilters,
    reset: () => changeFilters(DEFAULT_FNE_FILTERS),
  };
};

export type FneDashboardModel = ReturnType<typeof useFneDashboard>;
