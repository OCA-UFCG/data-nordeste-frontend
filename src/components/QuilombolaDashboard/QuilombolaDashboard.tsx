"use client";

import {
  QuilombolaEmptyLayout,
  QuilombolaGrids,
} from "@/components/QuilombolaDashboard/QuilombolaLayout";
import { QUILOMBOLA_CARD_SOURCE } from "@/components/QuilombolaDashboard/quilombolaTexts";
import {
  QUILOMBOLA_ICON,
  QUILOMBOLA_MACROTHEME,
  QUILOMBOLA_SOURCE,
  QUILOMBOLA_TITLE,
} from "@/components/QuilombolaDashboard/quilombolaTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoPanelFooter } from "@/components/ProtoPanel/ProtoPanelFooter";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildQuilombolaAnalise } from "@/features/panels/quilombola/quilombolaAnalise";
import {
  resolveQuilombolaCardStates,
  type QuilombolaCardStates,
} from "@/features/panels/quilombola/quilombolaCardState";
import {
  QUILOMBOLA_YEAR_RANGE,
  type QuilombolaPanelData,
} from "@/features/panels/quilombola/quilombolaPanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";

const YEARS = listYears(QUILOMBOLA_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: QuilombolaCardStates = {
  bigNumber: "loading",
  municipios: "loading",
  map: "loading",
  sexo: "loading",
  piramide: "loading",
  percentual: "loading",
  territorio: "loading",
};

/**
 * Painel da população quilombola no formato do protótipo: barra de filtros,
 * "Veja análise", grade de cards e a fonte com o catálogo. `failed`: a consulta falhou e os
 * cards mostram o erro com "Tentar de novo". Sem pessoa quilombola no
 * território, mostra o aviso e o mapa. `loading`: a página ainda carrega
 * (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * O texto do "Veja análise" veio do time de dados em 02/12/2026 (o protótipo
 * não tinha).
 *
 * @example <QuilombolaDashboard data={panel} catalogHref="/catalog?category=demografia" macroTheme="Demografia" updatedAt="12/2026" />
 */
export const QuilombolaDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = QUILOMBOLA_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: QuilombolaPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: QUILOMBOLA_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveQuilombolaCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: QUILOMBOLA_YEAR_RANGE,
    icon: QUILOMBOLA_ICON,
    tone: "perfil",
    imageSource: QUILOMBOLA_CARD_SOURCE,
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
  const analysis = buildQuilombolaAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: layout.place,
  });

  return (
    <ProtoToneContext.Provider value="perfil">
      <ProtoTerritorialFilters
        brand={{ icon: QUILOMBOLA_ICON, title: QUILOMBOLA_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          QUILOMBOLA_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("perfil")}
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
            <QuilombolaEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <QuilombolaGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <ProtoPanelFooter
          source={QUILOMBOLA_SOURCE}
          catalogHref={catalogHref}
        />
      </div>
    </ProtoToneContext.Provider>
  );
};
