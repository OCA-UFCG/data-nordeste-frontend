"use client";

import {
  IdhmEmptyLayout,
  IdhmGrids,
} from "@/components/IdhmDashboard/IdhmLayout";
import { IDHM_CARD_SOURCE } from "@/components/IdhmDashboard/idhmTexts";
import {
  IDHM_ICON,
  IDHM_MACROTHEME,
  IDHM_TITLE,
  IDHM_SOURCE,
} from "@/components/IdhmDashboard/idhmTheme";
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
import { buildIdhmAnalise } from "@/features/panels/idhm/idhmAnalise";
import {
  type IdhmCardStates,
  resolveIdhmCardStates,
} from "@/features/panels/idhm/idhmCardState";
import {
  IDHM_YEAR_RANGE,
  type IdhmPanelData,
} from "@/features/panels/idhm/idhmPanel";
import { isDefaultIdhmFilters } from "@/features/panels/idhm/idhmPlace";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

const YEARS = listYears(IDHM_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: IdhmCardStates = {
  indicadores: "loading",
  serie: "loading",
  map: "loading",
};

/**
 * Painel do IDHM no formato do protótipo: barra de filtros (Ano, Estado e
 * Município, sem Área), os seis números, a evolução nos Censos, o mapa e a
 * fonte com o catálogo. `failed`: a consulta falhou e os cards mostram o erro
 * com "Tentar de novo". Sem IDHM para o município, mostra o aviso e o mapa.
 * `loading`: a página ainda carrega (`loading.tsx`) e todos os cards mostram
 * o esqueleto.
 *
 * @example <IdhmDashboard data={panel} catalogHref="/catalog?category=desenvolvimento-social" macroTheme="Desenvolvimento Social" updatedAt="10/2026" />
 */
export const IdhmDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = IDHM_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: IdhmPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: IDHM_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveIdhmCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: IDHM_YEAR_RANGE,
    icon: IDHM_ICON,
    tone: "idh",
    imageSource: IDHM_CARD_SOURCE,
    macroTheme,
    updatedAt,
    showArea: false,
  });
  const layout = {
    data,
    selection: panel.selection,
    place: describeSelectedTerritory(data),
    states: panel.states,
    onRetry: panel.retry,
    onFiltersChange: panel.request,
  };
  const showEmpty = !failed && !loading && !data.indicadores;

  return (
    <ProtoToneContext.Provider value="idh">
      <ProtoTerritorialFilters
        brand={{ icon: IDHM_ICON, title: IDHM_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        showArea={false}
        requiredPlaces
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultIdhmFilters(panel.selection, IDHM_YEAR_RANGE.last)}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("idh")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        {/* Mesmo espaço até os cards que no Perfil: 24 px, 16 no celular. */}
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={
              showEmpty ? null : buildIdhmAnalise({ data, place: layout.place })
            }
            state={panel.states.indicadores}
            icon={IDHM_ICON}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <IdhmEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <IdhmGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter source={IDHM_SOURCE} catalogHref={catalogHref} />
      </div>
    </ProtoToneContext.Provider>
  );
};
