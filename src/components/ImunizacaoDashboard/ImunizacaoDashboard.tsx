"use client";

import Link from "next/link";
import {
  ImunizacaoEmptyLayout,
  ImunizacaoGrids,
} from "@/components/ImunizacaoDashboard/ImunizacaoLayout";
import { useImunizacaoMapView } from "@/components/ImunizacaoDashboard/ImunizacaoMapCard";
import {
  IMUNIZACAO_MACROTHEME,
  IMUNIZACAO_SOURCE,
  IMUNIZACAO_TITLE,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildImunizacaoAnalise } from "@/features/panels/imunizacao/imunizacaoAnalise";
import {
  type ImunizacaoCardStates,
  resolveImunizacaoCardStates,
} from "@/features/panels/imunizacao/imunizacaoCardState";
import type { ImunizacaoPanelData } from "@/features/panels/imunizacao/imunizacaoPanel";
import { IMUNIZACAO_YEARS } from "@/features/panels/imunizacao/imunizacaoRows";
import { listYears, withYear } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeDefaultPlaceLabel,
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

// O carregamento da página é o `ImunizacaoLoading` (esqueleto próprio, sem o
// painel); estes estados só cumprem o contrato de `useTerritorialPanel`.
const LOADING_STATES: ImunizacaoCardStates = {
  bigNumbers: "loading",
  publicos: "loading",
  vacinas: "loading",
  map: "loading",
};

// Navegação, estados dos cards e o que a grade recebe.
const useImunizacaoLayout = (data: ImunizacaoPanelData, failed: boolean) => {
  const panel = useTerritorialPanel(data.filters, {
    range: IMUNIZACAO_YEARS,
    failed,
    loading: false,
    loadingStates: LOADING_STATES,
    resolveStates: resolveImunizacaoCardStates,
  });
  const mapView = useImunizacaoMapView();

  // Os cards levam o ano no subtítulo ("Nordeste · 2025").
  const place = withYear(describeTerritorialPlace(data), data.filters.ano);
  const grids = {
    data,
    selection: panel.selection,
    mapView,
    place,
    states: panel.states,
    onRetry: panel.retry,
    onFiltersChange: panel.request,
  };

  return { pathname: panel.pathname, grids, reset: panel.reset };
};

/**
 * Painel de imunização no formato dos painéis nativos: barra de filtros,
 * "Veja mais", grade do Figma e o botão do catálogo. `failed`: a consulta
 * falhou e os cards mostram o erro com "Tentar de novo". Sem público-alvo no
 * recorte, mostra o aviso e o mapa.
 *
 * @example <ImunizacaoDashboard data={panel} catalogHref="/catalog?category=saude" macroTheme="Saúde" updatedAt="05/2025" />
 */
export const ImunizacaoDashboard = ({
  data,
  failed = false,
  catalogHref,
  macroTheme = IMUNIZACAO_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: ImunizacaoPanelData;
  failed?: boolean;
  catalogHref: string | null;
}) => {
  const sticky = useProtoSticky();
  const { pathname, grids, reset } = useImunizacaoLayout(data, failed);
  const cardMenu = useProtoCardMenuValue(data, pathname, catalogHref, {
    range: IMUNIZACAO_YEARS,
    icon: "hospital",
    tone: "saude",
    imageSource: IMUNIZACAO_SOURCE,
    macroTheme,
    updatedAt,
  });
  const showEmpty = !failed && data.totais.publico === 0;

  return (
    <ProtoToneContext.Provider value="saude">
      <ProtoTerritorialFilters
        brand={{ icon: "hospital", title: IMUNIZACAO_TITLE }}
        brandInBar
        data={{ ...data, filters: grids.selection }}
        years={listYears(IMUNIZACAO_YEARS)}
        onChange={grids.onFiltersChange}
        onClear={reset}
        isDefault={isDefaultTerritorialFilters(
          grids.selection,
          IMUNIZACAO_YEARS,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("saude")}
        className={`${PROTO_TEXT} mx-auto w-full max-w-[1440px] px-20 pt-8 pb-10 max-[1100px]:px-8 max-[1100px]:pt-6 max-[700px]:px-4 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={
              showEmpty
                ? null
                : buildImunizacaoAnalise({
                    data,
                    place: describeSelectedTerritory(data),
                    placeFull: grids.place,
                  })
            }
            state={grids.states.bigNumbers}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <ImunizacaoEmptyLayout
              {...grids}
              onReset={reset}
              resetLabel={describeDefaultPlaceLabel(IMUNIZACAO_YEARS)}
            />
          ) : (
            <ImunizacaoGrids {...grids} />
          )}
        </ProtoCardMenuContext.Provider>
        <Link
          href={catalogHref ?? "/catalog"}
          className={cn(BUTTON, "mt-4 flex w-full")}
        >
          Acessar o catálogo de dados
        </Link>
      </div>
    </ProtoToneContext.Provider>
  );
};
