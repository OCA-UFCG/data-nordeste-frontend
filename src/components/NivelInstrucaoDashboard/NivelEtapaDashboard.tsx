"use client";

import type { ReactNode } from "react";
import { NivelAreasCard } from "@/components/NivelInstrucaoDashboard/NivelAreasCard";
import {
  NivelEtapaEmptyLayout,
  NivelEtapaGrids,
  type NivelEtapaGridsProps,
} from "@/components/NivelInstrucaoDashboard/NivelEtapaLayout";
import {
  NivelInstrucaoShell,
  type NivelInstrucaoShellPanel,
} from "@/components/NivelInstrucaoDashboard/NivelInstrucaoShell";
import {
  describeNivelPlaces,
  type NivelTabProps,
} from "@/components/NivelInstrucaoDashboard/nivelTabProps";
import {
  type NivelInstrucaoTabVisao,
  useNivelInstrucaoPanel,
} from "@/components/NivelInstrucaoDashboard/useNivelInstrucaoPanel";
import type { PanelAnalysis } from "@/features/panels/panelAnalysis";
import type {
  PanelCardState,
  PanelLoadRequest,
} from "@/features/panels/panelCardState";
import { buildNivelEtapaAnalise } from "@/features/panels/nivelInstrucao/nivelInstrucaoAnalise";
import {
  type NivelEtapaCardKey,
  type NivelEtapaCardStates,
  type NivelSuperiorCardStates,
  resolveNivelEtapaCardStates,
  resolveNivelSuperiorCardStates,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import type {
  NivelInstrucaoMeioVisao,
  NivelInstrucaoTab,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import { NIVEL_VISAO_ETAPA } from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// As abas de etapa que o painel já mostra (todas menos a Geral).
type NivelEtapaTabVisao = Exclude<NivelInstrucaoTabVisao, "geral">;

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const ETAPA_LOADING: NivelEtapaCardStates = {
  bigNumbers: "loading",
  serie: "loading",
  map: "loading",
  corIdade: "loading",
};

const SUPERIOR_LOADING: NivelSuperiorCardStates = {
  ...ETAPA_LOADING,
  areas: "loading",
};

// Os cards de uma aba de etapa e os `Extra` dela (o Superior tem as áreas).
type NivelEtapaCards<Extra extends string> = NivelEtapaCardKey | Extra;

// O que muda de uma aba de etapa para outra: os cards e como cada um reage
// aos filtros.
type NivelEtapaTabOptions<Extra extends string> = {
  visao: NivelEtapaTabVisao;
  loadingStates: Record<NivelEtapaCards<Extra>, PanelCardState>;
  resolveStates: (
    status: PanelLoadRequest<TerritorialFilters>,
    current: TerritorialFilters,
  ) => Record<NivelEtapaCards<Extra>, PanelCardState>;
};

type NivelEtapaPanel<Extra extends string> = ReturnType<
  typeof useNivelInstrucaoPanel<NivelEtapaCards<Extra>>
>;

// O que a casca e a grade de uma aba de etapa recebem.
type NivelEtapaTab = {
  panel: NivelInstrucaoShellPanel;
  grids: NivelEtapaGridsProps;
  analysis: PanelAnalysis | null;
  showEmpty: boolean;
};

// O que a grade da etapa recebe: o mapa devolve o zoom pelo mesmo pedido da
// barra de filtros.
const buildNivelEtapaGrids = <Extra extends string>(
  visao: NivelEtapaTabVisao,
  { data, place }: { data: NivelEtapaData; place: string },
  panel: NivelEtapaPanel<Extra>,
): NivelEtapaGridsProps => ({
  nivel: NIVEL_VISAO_ETAPA[visao],
  data,
  place,
  states: panel.states,
  onRetry: panel.retry,
  selection: panel.selection,
  onFiltersChange: panel.request,
});

// Filtros, estados dos cards, a grade e a análise de uma aba de etapa.
const useNivelEtapaTab = <Extra extends string = never>(
  { data, failed, loading }: NivelTabProps<NivelEtapaData>,
  { visao, ...options }: NivelEtapaTabOptions<Extra>,
) => {
  const panel = useNivelInstrucaoPanel<NivelEtapaCards<Extra>>(data.filters, {
    ...options,
    visao,
    failed,
    loading,
  });
  const places = describeNivelPlaces(data);
  const nivel = NIVEL_VISAO_ETAPA[visao];

  return {
    panel,
    grids: buildNivelEtapaGrids(
      visao,
      { data, place: places.placeFull },
      panel,
    ),
    analysis: buildNivelEtapaAnalise({ data, ...places }, nivel),
    showEmpty: !failed && !loading && data.resumo === null,
  };
};

// A casca com a grade da etapa ou, sem adultos no recorte, o aviso e o mapa.
const NivelEtapaTabView = ({
  props,
  visao,
  tab,
  belowCorIdade,
}: {
  props: NivelTabProps<NivelEtapaData>;
  visao: NivelEtapaTabVisao;
  tab: NivelEtapaTab;
  belowCorIdade?: ReactNode;
}) => (
  <NivelInstrucaoShell
    {...props}
    visao={visao}
    panel={tab.panel}
    analysis={tab.analysis}
    analysisState={tab.grids.states.bigNumbers}
  >
    {tab.showEmpty ? (
      <NivelEtapaEmptyLayout {...tab.grids} onReset={tab.panel.reset} />
    ) : (
      <NivelEtapaGrids {...tab.grids} belowCorIdade={belowCorIdade} />
    )}
  </NivelInstrucaoShell>
);

// Aba Ensino Superior: a aba de etapa do nível "sup" com o card de áreas de
// formação embaixo do gráfico por idade.
const NivelSuperiorDashboard = (
  props: NivelTabProps<NivelInstrucaoSuperiorData>,
) => {
  const tab = useNivelEtapaTab<"areas">(props, {
    visao: "superior",
    loadingStates: SUPERIOR_LOADING,
    resolveStates: resolveNivelSuperiorCardStates,
  });
  const areas = (
    <NivelAreasCard
      data={props.data}
      place={tab.grids.place}
      state={tab.panel.states.areas}
      onRetry={tab.panel.retry}
    />
  );

  return (
    <NivelEtapaTabView
      props={props}
      visao="superior"
      tab={tab}
      belowCorIdade={areas}
    />
  );
};

// Abas Sem Instrução, Ensino Fundamental e Ensino Médio: só os cards comuns,
// com o gráfico por idade esticado até a altura do mapa (Figma `19429:209565`).
const NivelMeioDashboard = ({
  visao,
  ...props
}: NivelTabProps<NivelEtapaData> & { visao: NivelInstrucaoMeioVisao }) => {
  const tab = useNivelEtapaTab(props, {
    visao,
    loadingStates: ETAPA_LOADING,
    resolveStates: resolveNivelEtapaCardStates,
  });

  return <NivelEtapaTabView props={props} visao={visao} tab={tab} />;
};

/**
 * A aba de etapa aberta, com a casca do painel: o Ensino Superior com as
 * áreas de formação; Sem Instrução, Fundamental e Médio só com os cards
 * comuns.
 *
 * @example <NivelEtapaDashboard tab={{ visao: "medio", data: medio }} failed={false} loading={false} catalogHref="/catalog" />
 */
export const NivelEtapaDashboard = ({
  tab,
  ...props
}: Omit<NivelTabProps<unknown>, "data"> & {
  tab: Exclude<NivelInstrucaoTab, { visao: "geral" }>;
}) =>
  tab.visao === "superior" ? (
    <NivelSuperiorDashboard {...props} data={tab.data} />
  ) : (
    <NivelMeioDashboard {...props} visao={tab.visao} data={tab.data} />
  );
