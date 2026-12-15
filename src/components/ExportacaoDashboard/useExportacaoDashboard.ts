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
} from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import type { PanelLoadRequest } from "@/features/panels/panelCardState";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const useComexNavigation = <Filters extends ExportacaoFilters>(
  periodos: PeriodosMensais,
) => {
  const buildSearch = useCallback(
    (filters: Filters) => buildExportacaoSearch(filters, periodos),
    [periodos],
  );
  const navigation = usePanelNavigation(buildSearch);
  const showVisao = (filters: Filters) =>
    window.history.replaceState(
      null,
      "",
      `${navigation.pathname}${buildSearch(filters)}`,
    );

  return { ...navigation, buildSearch, showVisao };
};

// Estado de cada card: o esqueleto do `loading.tsx` ou o que os filtros
// pedidos esmaecem (cada painel sabe de quais filtros os cards dele dependem).
export type ComexCardStates<Filters, States> = {
  all: (state: "loading") => States;
  resolve: (status: PanelLoadRequest<Filters>) => States;
};

// IMPORTANT: o território vem inteiro de `next`, não por cima da seleção. O
// mapa omite `uf` e `mun` quando sobe de nível (recorteToTerritorial); com
// `{ ...selection, ...next }` o estado e o município antigos sobreviviam, e o
// clique no vazio ou no município escolhido não voltava (feedback 12/2026).
const withTerritorial = <Filters extends ExportacaoFilters>(
  selection: Filters,
  { ano, area, uf, mun }: TerritorialFilters,
): Filters => ({ ...selection, ano, area, uf, mun });

/**
 * Estado de um painel de comércio exterior (exportação ou importação): aba
 * aberta, filtros pedidos, estado de cada card e as ações. Filtrar leva a aba
 * aberta para a URL; trocar de aba não consulta o banco (as abas vêm na mesma
 * carga). `loading`: o `loading.tsx`, com todos os cards em esqueleto.
 *
 * @example const dashboard = useComexDashboard(panel, false, false, { all: allImportacaoCards, resolve: (status) => resolveImportacaoCardStates(status, panel.filters) });
 */
export const useComexDashboard = <Filters extends ExportacaoFilters, States>(
  data: { filters: Filters; periodos: PeriodosMensais },
  failed: boolean,
  loading: boolean,
  cardStates: ComexCardStates<Filters, States>,
) => {
  const navigation = useComexNavigation<Filters>(data.periodos);
  const { retrying, retry } = useProtoRetry();
  const filters = usePendingFilters(
    data.filters,
    navigation.applyFilters,
    navigation.isPending,
  );
  const [tab, setTab] = useServerTab<Filters["visao"]>(data.filters.visao);
  const { selection } = filters;

  // A aba aberta vai junto. O cast só junta de volta o que o tipo genérico
  // separa: os filtros comuns e a aba do próprio painel.
  const changeFilters = (next: ExportacaoFilters) =>
    filters.request({ ...next, visao: tab } as Filters);
  const selectTab = (visao: Filters["visao"]) => {
    if (visao === tab) return;
    setTab(visao);
    navigation.showVisao({ ...selection, visao });
  };
  const states = loading
    ? cardStates.all("loading")
    : cardStates.resolve({ failed, retrying, pending: filters.pending });

  return {
    tab,
    selectTab,
    selection,
    states,
    retry,
    pathname: navigation.pathname,
    share: navigation.buildSearch({ ...data.filters, visao: tab }),
    changeFilters,

    // A barra territorial e o mapa devolvem só os campos deles; o resto da
    // seleção (mês, seção) fica.
    changeTerritorial: (next: TerritorialFilters) =>
      changeFilters(withTerritorial(selection, next)),
    reset: () => changeFilters(defaultExportacaoFilters(data.periodos)),
  };
};

/**
 * Estado do painel de exportação (ver `useComexDashboard`).
 *
 * @example const dashboard = useExportacaoDashboard(panel, false, false);
 */
export const useExportacaoDashboard = (
  data: ExportacaoPanelData,
  failed: boolean,
  loading: boolean,
) =>
  useComexDashboard(data, failed, loading, {
    all: allExportacaoCards,
    resolve: (status) =>
      withMissingExportacaoCards(
        resolveExportacaoCardStates(status, data.filters),
        data,
      ),
  });

export type ExportacaoDashboardModel = ReturnType<
  typeof useExportacaoDashboard
>;

// O que a barra de filtros usa do modelo, nos dois painéis.
export type ComexFilterModel = {
  tab: string;
  selection: ExportacaoFilters;
  changeFilters: (next: ExportacaoFilters) => void;
  changeTerritorial: (next: TerritorialFilters) => void;
  reset: () => void;
};
