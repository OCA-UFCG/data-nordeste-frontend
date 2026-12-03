"use client";

import {
  SaudeEmptyLayout,
  SaudeGrids,
} from "@/components/SaudeDashboard/SaudeLayout";
import { SAUDE_CARD_SOURCE } from "@/components/SaudeDashboard/saudeTexts";
import {
  SAUDE_ICON,
  SAUDE_MACROTHEME,
  SAUDE_SOURCE,
  SAUDE_TITLE,
} from "@/components/SaudeDashboard/saudeTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildSaudeAnalise } from "@/features/panels/saude/saudeAnalise";
import {
  resolveSaudeCardStates,
  type SaudeCardStates,
} from "@/features/panels/saude/saudeCardState";
import {
  SAUDE_YEAR_RANGE,
  type SaudePanelData,
} from "@/features/panels/saude/saudePanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";

const YEARS = listYears(SAUDE_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: SaudeCardStates = {
  bigNumbers: "loading",
  evolucao: "loading",
  map: "loading",
  tipos: "loading",
};

/**
 * Painel de estabelecimentos de saúde no formato do protótipo: barra de
 * filtros, grade de cards e a fonte com o catálogo. `failed`: a consulta
 * falhou e os cards mostram o erro com "Tentar de novo". Sem estabelecimento
 * no território e ano, mostra o aviso e o mapa. `loading`: a página ainda
 * carrega (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * O "Veja análise" segue o modelo do time de dados (03/12/2026); o protótipo
 * não tinha texto para este painel.
 *
 * @example <SaudeDashboard data={panel} catalogHref="/catalog?category=saude" macroTheme="Saúde" updatedAt="11/2026" />
 */
export const SaudeDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = SAUDE_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: SaudePanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: SAUDE_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveSaudeCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: SAUDE_YEAR_RANGE,
    icon: SAUDE_ICON,
    tone: "saude",
    imageSource: SAUDE_CARD_SOURCE,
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
  const analysis = buildSaudeAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: layout.place,
  });

  return (
    <ProtoToneContext.Provider value="saude">
      <ProtoTerritorialFilters
        brand={{ icon: SAUDE_ICON, title: SAUDE_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          SAUDE_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("saude")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        {showEmpty ? null : (
          <div className="mb-6 max-[700px]:mb-4">
            <ProtoVejaMais
              analysis={analysis}
              state={panel.states.bigNumbers}
            />
          </div>
        )}
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <SaudeEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <SaudeGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter source={SAUDE_SOURCE} catalogHref={catalogHref} />
      </div>
    </ProtoToneContext.Provider>
  );
};
