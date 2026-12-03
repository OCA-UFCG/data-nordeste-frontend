"use client";

import {
  AnalfabetismoEmptyLayout,
  AnalfabetismoGrids,
} from "@/components/AnalfabetismoDashboard/AnalfabetismoLayout";
import { ANALFABETISMO_CARD_SOURCE } from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import {
  ANALFABETISMO_ICON,
  ANALFABETISMO_MACROTHEME,
  ANALFABETISMO_SOURCE,
  ANALFABETISMO_TITLE,
} from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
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
import { buildAnalfabetismoAnalise } from "@/features/panels/analfabetismo/analfabetismoAnalise";
import {
  type AnalfabetismoCardStates,
  resolveAnalfabetismoCardStates,
} from "@/features/panels/analfabetismo/analfabetismoCardState";
import {
  ANALFABETISMO_YEAR_RANGE,
  type AnalfabetismoPanelData,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";

const YEARS = listYears(ANALFABETISMO_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: AnalfabetismoCardStates = {
  bigNumber: "loading",
  porte: "loading",
  map: "loading",
  corIdade: "loading",
  meta: "loading",
  serie: "loading",
};

/**
 * Painel de analfabetismo no formato do protótipo: barra de filtros, "Veja
 * mais", grade de cards e a fonte com o catálogo. `failed`: a consulta falhou
 * e os cards mostram o erro com "Tentar de novo". Sem ninguém de 15 anos ou
 * mais no território e ano, mostra o aviso e o mapa. `loading`: a página
 * ainda carrega (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * `macroTheme` e `updatedAt` ("MM/AAAA") vão no cabeçalho e no rodapé da imagem
 * baixada do mapa.
 *
 * @example <AnalfabetismoDashboard data={panel} catalogHref="/catalog?category=educacao" macroTheme="Educação" updatedAt="11/2026" />
 */
export const AnalfabetismoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = ANALFABETISMO_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: AnalfabetismoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: ANALFABETISMO_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveAnalfabetismoCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: ANALFABETISMO_YEAR_RANGE,
    icon: ANALFABETISMO_ICON,
    tone: "educacao",
    imageSource: ANALFABETISMO_CARD_SOURCE,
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
  const analysis = buildAnalfabetismoAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: layout.place,
  });

  return (
    <ProtoToneContext.Provider value="educacao">
      <ProtoTerritorialFilters
        brand={{ icon: ANALFABETISMO_ICON, title: ANALFABETISMO_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          ANALFABETISMO_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("educacao")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={showEmpty ? null : analysis}
            state={panel.states.bigNumber}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <AnalfabetismoEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <AnalfabetismoGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter
          source={ANALFABETISMO_SOURCE}
          catalogHref={catalogHref}
        />
      </div>
    </ProtoToneContext.Provider>
  );
};
