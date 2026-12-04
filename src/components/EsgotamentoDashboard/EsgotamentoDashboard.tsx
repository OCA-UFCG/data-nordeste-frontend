"use client";

import {
  EsgotamentoEmptyLayout,
  EsgotamentoGrids,
} from "@/components/EsgotamentoDashboard/EsgotamentoLayout";
import { ESGOTAMENTO_CARD_SOURCE } from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import {
  ESGOTAMENTO_ICON,
  ESGOTAMENTO_MACROTHEME,
  ESGOTAMENTO_SOURCE,
  ESGOTAMENTO_TITLE,
} from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildEsgotamentoAnalise } from "@/features/panels/esgotamento/esgotamentoAnalise";
import {
  resolveEsgotamentoCardStates,
  type EsgotamentoCardStates,
} from "@/features/panels/esgotamento/esgotamentoCardState";
import {
  ESGOTAMENTO_YEAR_RANGE,
  type EsgotamentoPanelData,
} from "@/features/panels/esgotamento/esgotamentoPanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";

const YEARS = listYears(ESGOTAMENTO_YEAR_RANGE);

const buildAnalise = (data: EsgotamentoPanelData) =>
  buildEsgotamentoAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: describeTerritorialPlace(data),
  });

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: EsgotamentoCardStates = {
  bigNumbers: "loading",
  serie: "loading",
  tipos: "loading",
  map: "loading",
  ranking: "loading",
};

/**
 * Painel de esgotamento sanitário no formato do Figma: barra de filtros,
 * grade de cards, "Veja análise" (modelo do time de dados, 04/12/2026) e a
 * fonte com o catálogo. `failed`: a
 * consulta falhou e os cards mostram o erro com "Tentar de novo". Sem
 * domicílio no território e ano, mostra o aviso e o mapa. `loading`: a página
 * ainda carrega (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * @example <EsgotamentoDashboard data={panel} catalogHref="/catalog?category=infraestrutura" macroTheme="Infraestrutura e Saneamento" updatedAt="05/2025" />
 */
export const EsgotamentoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = ESGOTAMENTO_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: EsgotamentoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: ESGOTAMENTO_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveEsgotamentoCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: ESGOTAMENTO_YEAR_RANGE,
    icon: ESGOTAMENTO_ICON,
    tone: "infra",
    imageSource: ESGOTAMENTO_CARD_SOURCE,
    macroTheme,
    updatedAt,
  });
  const layout = {
    data,
    selection: panel.selection,
    place: describeTerritorialPlace(data),
    states: panel.states,
    onRetry: panel.retry,
    onFiltersChange: panel.request,
  };
  const showEmpty = !failed && !loading && !data.resumo;

  return (
    <ProtoToneContext.Provider value="infra">
      <ProtoTerritorialFilters
        brand={{ icon: ESGOTAMENTO_ICON, title: ESGOTAMENTO_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          ESGOTAMENTO_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("infra")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        {/* Botão flutuante (fixed), mas dentro do tom: a cor vem das variáveis
            CSS deste elemento. */}
        <ProtoVejaMais
          analysis={showEmpty ? null : buildAnalise(data)}
          state={panel.states.bigNumbers}
        />
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <EsgotamentoEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <EsgotamentoGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter
          source={ESGOTAMENTO_SOURCE}
          catalogHref={catalogHref}
        />
      </div>
    </ProtoToneContext.Provider>
  );
};
