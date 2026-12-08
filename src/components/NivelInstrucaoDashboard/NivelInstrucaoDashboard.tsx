"use client";

import {
  NivelGeralEmptyLayout,
  NivelGeralGrids,
} from "@/components/NivelInstrucaoDashboard/NivelGeralLayout";
import { NivelInstrucaoShell } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoShell";
import {
  NivelSuperiorEmptyLayout,
  NivelSuperiorGrids,
  type NivelSuperiorGridsProps,
} from "@/components/NivelInstrucaoDashboard/NivelSuperiorLayout";
import { useNivelInstrucaoPanel } from "@/components/NivelInstrucaoDashboard/useNivelInstrucaoPanel";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  buildNivelEtapaAnalise,
  buildNivelGeralAnalise,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoAnalise";
import {
  type NivelGeralCardStates,
  type NivelSuperiorCardStates,
  resolveNivelGeralCardStates,
  resolveNivelSuperiorCardStates,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import type { NivelInstrucaoGeralData } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import type { NivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const GERAL_LOADING: NivelGeralCardStates = {
  niveis: "loading",
  sexo: "loading",
  municipios: "loading",
};

const SUPERIOR_LOADING: NivelSuperiorCardStates = {
  bigNumbers: "loading",
  serie: "loading",
  map: "loading",
  corIdade: "loading",
  areas: "loading",
};

type NivelTabProps<Data> = PosterPanelInfo & {
  data: Data;
  failed: boolean;
  loading: boolean;
  catalogHref: string | null;
};

const describePlaces = (
  data: NivelInstrucaoGeralData | NivelInstrucaoSuperiorData,
) => ({
  place: describeSelectedTerritory(data),
  placeFull: describeTerritorialPlace(data),
});

// Filtros e estados dos cards da Geral.
const useNivelGeralPanel = ({
  data,
  failed,
  loading,
}: NivelTabProps<NivelInstrucaoGeralData>) =>
  useNivelInstrucaoPanel(data.filters, {
    visao: "geral",
    failed,
    loading,
    loadingStates: GERAL_LOADING,
    resolveStates: resolveNivelGeralCardStates,
  });

// Filtros, estados dos cards e o que a grade da Geral recebe.
const useNivelGeralTab = (props: NivelTabProps<NivelInstrucaoGeralData>) => {
  const { data, failed, loading } = props;
  const panel = useNivelGeralPanel(props);
  const places = describePlaces(data);

  return {
    panel,
    card: { data, place: places.placeFull, onRetry: panel.retry },
    analysis: buildNivelGeralAnalise({ data, ...places }),
    showEmpty: !failed && !loading && data.niveis.length === 0,
  };
};

const NivelGeralDashboard = (props: NivelTabProps<NivelInstrucaoGeralData>) => {
  const { panel, card, analysis, showEmpty } = useNivelGeralTab(props);

  return (
    <NivelInstrucaoShell
      {...props}
      visao="geral"
      panel={panel}
      analysis={analysis}
      analysisState={panel.states.niveis}
    >
      {showEmpty ? (
        <NivelGeralEmptyLayout {...card} onReset={panel.reset} />
      ) : (
        <NivelGeralGrids {...card} states={panel.states} />
      )}
    </NivelInstrucaoShell>
  );
};

// Filtros e estados dos cards do Ensino Superior.
const useNivelSuperiorPanel = ({
  data,
  failed,
  loading,
}: NivelTabProps<NivelInstrucaoSuperiorData>) =>
  useNivelInstrucaoPanel(data.filters, {
    visao: "superior",
    failed,
    loading,
    loadingStates: SUPERIOR_LOADING,
    resolveStates: resolveNivelSuperiorCardStates,
  });

type NivelSuperiorPanel = ReturnType<typeof useNivelSuperiorPanel>;

// O que a grade do Ensino Superior recebe: o mapa devolve o zoom pelo mesmo
// pedido da barra de filtros.
const buildNivelSuperiorGrids = (
  data: NivelInstrucaoSuperiorData,
  place: string,
  panel: NivelSuperiorPanel,
): NivelSuperiorGridsProps => ({
  data,
  place,
  states: panel.states,
  onRetry: panel.retry,
  selection: panel.selection,
  onFiltersChange: panel.request,
});

// Filtros, estados dos cards, a grade e a análise do Ensino Superior.
const useNivelSuperiorTab = (
  props: NivelTabProps<NivelInstrucaoSuperiorData>,
) => {
  const { data, failed, loading } = props;
  const panel = useNivelSuperiorPanel(props);
  const places = describePlaces(data);

  return {
    panel,
    grids: buildNivelSuperiorGrids(data, places.placeFull, panel),
    analysis: buildNivelEtapaAnalise({ data, ...places }, "sup"),
    showEmpty: !failed && !loading && data.resumo === null,
  };
};

const NivelSuperiorDashboard = (
  props: NivelTabProps<NivelInstrucaoSuperiorData>,
) => {
  const { panel, grids, analysis, showEmpty } = useNivelSuperiorTab(props);

  return (
    <NivelInstrucaoShell
      {...props}
      visao="superior"
      panel={panel}
      analysis={analysis}
      analysisState={panel.states.bigNumbers}
    >
      {showEmpty ? (
        <NivelSuperiorEmptyLayout {...grids} onReset={panel.reset} />
      ) : (
        <NivelSuperiorGrids {...grids} />
      )}
    </NivelInstrucaoShell>
  );
};

/**
 * Painel de nível de instrução no formato do Figma, dentro da aba aberta:
 * barra de filtros, "Veja análise", a grade da aba e o botão do catálogo.
 * `failed`: a consulta falhou e os cards mostram o erro com "Tentar de novo";
 * `loading`: o `loading.tsx`, com os cards em esqueleto. Sem adultos no
 * recorte, mostra o aviso (e, no Ensino Superior, o mapa).
 *
 * `macroTheme` e `updatedAt` ("MM/AAAA") vão no cartaz das imagens baixadas.
 *
 * @example <NivelInstrucaoDashboard tab={{ visao: "geral", data: geral }} catalogHref="/catalog?category=educacao" macroTheme="Educação" updatedAt="12/2026" />
 */
export const NivelInstrucaoDashboard = ({
  tab,
  failed = false,
  loading = false,
  ...props
}: PosterPanelInfo & {
  tab: NivelInstrucaoTab;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const common = { ...props, failed, loading };

  return tab.visao === "superior" ? (
    <NivelSuperiorDashboard {...common} data={tab.data} />
  ) : (
    <NivelGeralDashboard {...common} data={tab.data} />
  );
};
