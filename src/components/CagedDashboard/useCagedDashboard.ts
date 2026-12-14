"use client";

import { useCallback } from "react";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import { useServerTab } from "@/components/ProtoPanel/useServerTab";
import {
  allCagedCards,
  resolveCagedCardStates,
} from "@/features/panels/caged/cagedCardState";
import {
  buildCagedSearch,
  type CagedFilters,
  type CagedVisao,
  defaultCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const useCagedNavigation = (data: CagedPanelData) => {
  const { periodos } = data;
  const buildSearch = useCallback(
    (filters: CagedFilters) => buildCagedSearch(filters, periodos),
    [periodos],
  );
  const navigation = usePanelNavigation(buildSearch);
  const showVisao = (filters: CagedFilters) =>
    window.history.replaceState(
      null,
      "",
      `${navigation.pathname}${buildSearch(filters)}`,
    );

  return { ...navigation, buildSearch, showVisao };
};

/**
 * Estado do painel do CAGED: aba aberta, filtros pedidos, estado de cada card
 * e as ações. Filtrar leva a aba aberta para a URL; trocar de aba não
 * consulta o banco (a carga traz todas). `loading`: o `loading.tsx`, com
 * todos os cards em esqueleto.
 *
 * @example const dashboard = useCagedDashboard(panel, false, false);
 */
export const useCagedDashboard = (
  data: CagedPanelData,
  failed: boolean,
  loading: boolean,
) => {
  const navigation = useCagedNavigation(data);
  const { retrying, retry } = useProtoRetry();
  const filters = usePendingFilters(
    data.filters,
    navigation.applyFilters,
    navigation.isPending,
  );
  const [tab, setTab] = useServerTab(data.filters.visao);
  const { selection } = filters;
  const changeFilters = (next: CagedFilters) =>
    filters.request({ ...next, visao: tab });
  const selectTab = (visao: CagedVisao) => {
    if (visao === tab) return;
    setTab(visao);
    navigation.showVisao({ ...selection, visao });
  };

  return {
    tab,
    selectTab,
    selection,
    states: loading
      ? allCagedCards("loading")
      : resolveCagedCardStates(
          { failed, retrying, pending: filters.pending },
          data.filters,
        ),
    retry,
    pathname: navigation.pathname,
    share: navigation.buildSearch({ ...data.filters, visao: tab }),
    changeFilters,

    // A barra territorial devolve só os campos dela; o resto da seleção fica.
    // IMPORTANT: `uf` e `mun` entram sempre, vazios quando faltam. O mapa
    // (`recorteToTerritorial`) omite a chave do recorte vazio, e o espalhamento
    // mantinha o estado antigo: clicar no mar ou afastar o zoom não voltava
    // para a área (feedback dos painéis, 12/2026, CAGED, mapa 2).
    changeTerritorial: (next: TerritorialFilters) =>
      changeFilters({ ...selection, uf: [], mun: [], ...next }),
    reset: () => changeFilters(defaultCagedFilters(data.periodos)),
  };
};

export type CagedDashboardModel = ReturnType<typeof useCagedDashboard>;
