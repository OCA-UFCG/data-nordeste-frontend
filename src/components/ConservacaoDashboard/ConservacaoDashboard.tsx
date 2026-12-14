"use client";

import { useMemo } from "react";
import { ConservacaoAnoField } from "@/components/ConservacaoDashboard/ConservacaoAnoField";
import { ConservacaoEsferaField } from "@/components/ConservacaoDashboard/ConservacaoEsferaField";
import { ConservacaoBody } from "@/components/ConservacaoDashboard/ConservacaoLayout";
import { ConservacaoVisaoPanel } from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import {
  CONSERVACAO_CARD_SOURCE,
  CONSERVACAO_SOURCE,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  CONSERVACAO_ICON,
  CONSERVACAO_MACROTHEME,
  CONSERVACAO_TITLE,
  CONSERVACAO_TONE,
} from "@/components/ConservacaoDashboard/conservacaoTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildConservacaoAnalise } from "@/features/panels/conservacao/conservacaoAnalise";
import {
  type ConservacaoCardStates,
  resolveConservacaoCardStates,
} from "@/features/panels/conservacao/conservacaoCardState";
import {
  buildConservacaoSearch,
  CONSERVACAO_DEFAULT_FILTERS,
  CONSERVACAO_PLACE_RANGE,
  type ConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";
import {
  describeConservacaoExtraChips,
  describeConservacaoPlaceYear,
  isDefaultConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoPlace";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

const buildAnalise = (data: ConservacaoPanelData) =>
  buildConservacaoAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: describeTerritorialPlace(data),
  });

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: ConservacaoCardStates = {
  bigNumbers: "loading",
  acumulado: "loading",
  maiores: "loading",
  plano: "loading",
  integral: "loading",
  sustentavel: "loading",
};

type ConservacaoDashboardProps = PosterPanelInfo & {
  data: ConservacaoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
};

const useConservacaoPanel = (
  data: ConservacaoPanelData,
  failed: boolean,
  loading: boolean,
) =>
  useTerritorialPanel<keyof ConservacaoCardStates, ConservacaoFilters>(
    data.filters,
    {
      range: CONSERVACAO_PLACE_RANGE,
      buildSearch: buildConservacaoSearch,
      defaults: CONSERVACAO_DEFAULT_FILTERS,
      failed,
      loading,
      loadingStates: LOADING_STATES,
      resolveStates: resolveConservacaoCardStates,
    },
  );

// O link e os chips do "Compartilhar" levam os anos marcados e a Esfera,
// depois dos chips de lugar.
const useShare = (data: ConservacaoPanelData) =>
  useMemo(
    () => ({
      search: buildConservacaoSearch(data.filters),
      extraChips: describeConservacaoExtraChips(data.filters),
    }),
    [data],
  );

/**
 * Visão geral do painel de Unidades de Conservação no formato do Figma, dentro
 * da aba da casca: barra de filtros (Ano de marcar e Esfera), grade de cards,
 * "Veja análise" (modelo do time de dados, 06/12/2026) e o botão do catálogo. `failed`: a consulta falhou e os
 * cards mostram o erro com "Tentar de novo". Sem UC no recorte, mostra o
 * aviso. Sem a linha "Fonte dos dados" (decisão do time de 30/11/2026).
 *
 * @example <ConservacaoDashboard data={panel} catalogHref="/catalog?category=meio-ambiente" />
 */
export const ConservacaoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = CONSERVACAO_MACROTHEME,
  updatedAt,
}: ConservacaoDashboardProps) => {
  const panel = useConservacaoPanel(data, failed, loading);
  const sticky = useProtoSticky();
  const share = useShare(data);
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: CONSERVACAO_PLACE_RANGE,
    icon: CONSERVACAO_ICON,
    tone: CONSERVACAO_TONE,
    imageSource: CONSERVACAO_CARD_SOURCE,
    macroTheme,
    updatedAt,
    ...share,
  });
  const selection = { ...data, filters: panel.selection };
  const place = describeTerritorialPlace(data);
  const showEmpty = !failed && !loading && !data.resumo;

  // A barra devolve só os campos territoriais; o Ano de marcar e a Esfera
  // ficam no estado do painel, como os campos extras da exportação.
  const changeTerritorial = (filters: TerritorialFilters) =>
    panel.request({ ...panel.selection, ...filters });

  return (
    <ProtoToneContext.Provider value={CONSERVACAO_TONE}>
      <ProtoTerritorialFilters
        brand={{ icon: CONSERVACAO_ICON, title: CONSERVACAO_TITLE }}
        brandInBar
        disabled={loading}
        data={selection}
        years={data.anos}
        summaryTitle={describeConservacaoPlaceYear(
          describeTerritorialPlace(selection),
          panel.selection.anos,
        )}
        extraFields={{
          year: (look) => (
            <ConservacaoAnoField
              look={look}
              anos={data.anos}
              values={panel.selection.anos}
              onChange={(anos) => panel.request({ ...panel.selection, anos })}
            />
          ),
          trailing: (look) => (
            <ConservacaoEsferaField
              look={look}
              value={panel.selection.esfera}
              onChange={(esfera) =>
                panel.request({ ...panel.selection, esfera })
              }
            />
          ),
        }}
        onChange={changeTerritorial}
        onClear={panel.reset}
        isDefault={isDefaultConservacaoFilters(panel.selection)}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      {/* O painel da aba (`role="tabpanel"`) da casca; a barra de filtros
          fica fora dele, como na aba por unidade e no IDH. */}
      <ConservacaoVisaoPanel active="geral">
        {showEmpty ? null : (
          <ProtoVejaMais
            analysis={buildAnalise(data)}
            state={panel.states.bigNumbers}
          />
        )}
        <ProtoCardMenuContext.Provider value={cardMenu}>
          <ConservacaoBody
            data={data}
            place={place}
            states={panel.states}
            onRetry={panel.retry}
            showEmpty={showEmpty}
            onReset={panel.reset}
            onSelectAllYears={() =>
              panel.request({ ...panel.selection, anos: undefined })
            }
          />
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter
          source={CONSERVACAO_SOURCE}
          catalogHref={catalogHref}
        />
      </ConservacaoVisaoPanel>
    </ProtoToneContext.Provider>
  );
};
