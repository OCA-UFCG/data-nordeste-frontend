"use client";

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
import { RuaEmptyLayout, RuaGrids } from "@/components/RuaDashboard/RuaLayout";
import { RUA_CARD_SOURCE } from "@/components/RuaDashboard/ruaTexts";
import {
  RUA_ICON,
  RUA_MACROTHEME,
  RUA_SOURCE,
  RUA_TITLE,
} from "@/components/RuaDashboard/ruaTheme";
import { buildRuaAnalise } from "@/features/panels/rua/ruaAnalise";
import {
  resolveRuaCardStates,
  type RuaCardStates,
} from "@/features/panels/rua/ruaCardState";
import {
  RUA_YEAR_RANGE,
  type RuaPanelData,
} from "@/features/panels/rua/ruaPanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";

const YEARS = listYears(RUA_YEAR_RANGE);

// INTENTIONAL: o tom rosa do Perfil demográfico; o painel é de Demografia
// (`--pk` do protótipo) e não ganha um tom próprio.
const TONE = "perfil";

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: RuaCardStates = {
  bigNumbers: "loading",
  familiasPessoas: "loading",
  perfil: "loading",
  bolsaFamilia: "loading",
  map: "loading",
  renda: "loading",
  ranking: "loading",
};

/**
 * Painel de população em situação de rua no CadÚnico no formato do
 * protótipo: barra de filtros, "Veja análise", grade de cards e a fonte com
 * o catálogo.
 * `failed`: a consulta falhou e os cards mostram o erro com "Tentar de novo".
 * Sem pessoa no território e ano, mostra o aviso e o mapa. `loading`: a página
 * ainda carrega (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * O texto do "Veja análise" veio do time de dados em 02/12/2026 (o protótipo
 * não tinha).
 *
 * @example <RuaDashboard data={panel} catalogHref="/catalog?category=demografia" macroTheme="Demografia" updatedAt="11/2026" />
 */
export const RuaDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = RUA_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: RuaPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: RUA_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveRuaCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: RUA_YEAR_RANGE,
    icon: RUA_ICON,
    tone: TONE,
    imageSource: RUA_CARD_SOURCE,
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
  const analysis = buildRuaAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: layout.place,
  });

  return (
    <ProtoToneContext.Provider value={TONE}>
      <ProtoTerritorialFilters
        brand={{ icon: RUA_ICON, title: RUA_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(panel.selection, RUA_YEAR_RANGE)}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle(TONE)}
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
            <RuaEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <RuaGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter source={RUA_SOURCE} catalogHref={catalogHref} />
      </div>
    </ProtoToneContext.Provider>
  );
};
