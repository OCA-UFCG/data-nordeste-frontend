"use client";

import { NivelEtapaDashboard } from "@/components/NivelInstrucaoDashboard/NivelEtapaDashboard";
import {
  NivelGeralEmptyLayout,
  NivelGeralGrids,
} from "@/components/NivelInstrucaoDashboard/NivelGeralLayout";
import { NivelInstrucaoShell } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoShell";
import {
  describeNivelPlaces,
  type NivelTabProps,
} from "@/components/NivelInstrucaoDashboard/nivelTabProps";
import { useNivelInstrucaoPanel } from "@/components/NivelInstrucaoDashboard/useNivelInstrucaoPanel";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import { buildNivelGeralAnalise } from "@/features/panels/nivelInstrucao/nivelInstrucaoAnalise";
import {
  type NivelGeralCardStates,
  resolveNivelGeralCardStates,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoCardState";
import type { NivelInstrucaoGeralData } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import type { NivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const GERAL_LOADING: NivelGeralCardStates = {
  niveis: "loading",
  sexo: "loading",
  municipios: "loading",
};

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
  const places = describeNivelPlaces(data);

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

/**
 * Painel de nível de instrução no formato do Figma, dentro da aba aberta:
 * barra de filtros, "Veja análise", a grade da aba e o botão do catálogo.
 * `failed`: a consulta falhou e os cards mostram o erro com "Tentar de novo";
 * `loading`: o `loading.tsx`, com os cards em esqueleto. Sem adultos no
 * recorte, mostra o aviso (e, nas abas de etapa, o mapa).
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

  return tab.visao === "geral" ? (
    <NivelGeralDashboard {...common} data={tab.data} />
  ) : (
    <NivelEtapaDashboard {...common} tab={tab} />
  );
};
