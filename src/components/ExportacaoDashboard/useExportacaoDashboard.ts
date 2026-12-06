"use client";

import { useCallback } from "react";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import { useServerTab } from "@/components/ProtoPanel/useServerTab";
import {
  allExportacaoCards,
  resolveExportacaoCardStates,
  withMissingExportacaoCards,
} from "@/features/panels/exportacao/exportacaoCardState";
import {
  buildExportacaoSearch,
  defaultExportacaoFilters,
  type ExportacaoFilters,
  type ExportacaoVisao,
} from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const useExportacaoNavigation = (data: ExportacaoPanelData) => {
  const { periodos } = data;
  const buildSearch = useCallback(
    (filters: ExportacaoFilters) => buildExportacaoSearch(filters, periodos),
    [periodos],
  );
  const navigation = usePanelNavigation(buildSearch);
  const showVisao = (filters: ExportacaoFilters) =>
    window.history.replaceState(
      null,
      "",
      `${navigation.pathname}${buildSearch(filters)}`,
    );

  return { ...navigation, buildSearch, showVisao };
};

/**
 * Estado do painel de exportação: aba aberta, filtros pedidos, estado de cada
 * card e as ações. Filtrar leva a aba aberta para a URL; trocar de aba não
 * consulta o banco (as três vêm na mesma carga). `loading`: o `loading.tsx`,
 * com todos os cards em esqueleto.
 *
 * @example const dashboard = useExportacaoDashboard(panel, false, false);
 */
export const useExportacaoDashboard = (
  data: ExportacaoPanelData,
  failed: boolean,
  loading: boolean,
) => {
  const navigation = useExportacaoNavigation(data);
  const { retrying, retry } = useProtoRetry();
  const filters = usePendingFilters(
    data.filters,
    navigation.applyFilters,
    navigation.isPending,
  );
  const [tab, setTab] = useServerTab(data.filters.visao);
  const { selection } = filters;
  const changeFilters = (next: ExportacaoFilters) =>
    filters.request({ ...next, visao: tab });
  const selectTab = (visao: ExportacaoVisao) => {
    if (visao === tab) return;
    setTab(visao);
    navigation.showVisao({ ...selection, visao });
  };
  const states = loading
    ? allExportacaoCards("loading")
    : withMissingExportacaoCards(
        resolveExportacaoCardStates(
          { failed, retrying, pending: filters.pending },
          data.filters,
        ),
        data,
      );

  return {
    tab,
    selectTab,
    selection,
    states,
    retry,
    pathname: navigation.pathname,
    share: navigation.buildSearch({ ...data.filters, visao: tab }),
    changeFilters,

    // A barra territorial devolve só os campos dela; o resto da seleção fica.
    changeTerritorial: (next: TerritorialFilters) =>
      changeFilters({ ...selection, ...next }),
    reset: () => changeFilters(defaultExportacaoFilters(data.periodos)),
  };
};

export type ExportacaoDashboardModel = ReturnType<
  typeof useExportacaoDashboard
>;
