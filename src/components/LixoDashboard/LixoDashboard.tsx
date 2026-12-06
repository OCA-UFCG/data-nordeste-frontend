"use client";

import Link from "next/link";
import {
  LixoEmptyLayout,
  LixoGrids,
} from "@/components/LixoDashboard/LixoLayout";
import {
  LIXO_MACROTHEME,
  LIXO_SHORT_TITLE,
  LIXO_SOURCE,
} from "@/components/LixoDashboard/lixoTexts";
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
import { buildLixoAnalise } from "@/features/panels/lixo/lixoAnalise";
import {
  type LixoCardStates,
  resolveLixoCardStates,
} from "@/features/panels/lixo/lixoCardState";
import type { LixoPanelData } from "@/features/panels/lixo/lixoPanel";
import { LIXO_YEARS } from "@/features/panels/lixo/lixoRows";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeDefaultPlaceLabel,
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

// `loading.tsx` da rota: todos os cards em esqueleto.
const LOADING_STATES: LixoCardStates = {
  bigNumbers: "loading",
  serie: "loading",
  destinos: "loading",
  map: "loading",
  municipios: "loading",
};

// Navegação, estados dos cards e o que a grade recebe.
const useLixoLayout = (
  data: LixoPanelData,
  failed: boolean,
  loading: boolean,
) => {
  const panel = useTerritorialPanel(data.filters, {
    range: LIXO_YEARS,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveLixoCardStates,
  });
  const grids = {
    data,
    selection: panel.selection,
    place: describeTerritorialPlace(data),
    states: panel.states,
    onRetry: panel.retry,
    onFiltersChange: panel.request,
  };

  return { pathname: panel.pathname, grids, reset: panel.reset };
};

/**
 * Painel de destino do lixo no formato dos painéis nativos: barra de filtros,
 * "Veja análise", grade do Figma e o botão do catálogo. `failed`: a consulta
 * falhou e os cards mostram o erro com "Tentar de novo"; `loading`: o
 * `loading.tsx` da rota, com os cards em esqueleto. Sem domicílios no recorte,
 * mostra o aviso e o mapa.
 *
 * @example <LixoDashboard data={panel} catalogHref="/catalog?category=infraestrutura" macroTheme="Infraestrutura e Saneamento" updatedAt="05/2025" />
 */
export const LixoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = LIXO_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: LixoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const sticky = useProtoSticky();
  const { pathname, grids, reset } = useLixoLayout(data, failed, loading);
  const cardMenu = useProtoCardMenuValue(data, pathname, catalogHref, {
    range: LIXO_YEARS,
    icon: "wrench",
    tone: "infra",
    imageSource: LIXO_SOURCE,
    macroTheme,
    updatedAt,
  });
  const showEmpty = !failed && !loading && data.totais.total === 0;

  return (
    <ProtoToneContext.Provider value="infra">
      <ProtoTerritorialFilters
        brand={{ icon: "wrench", title: LIXO_SHORT_TITLE }}
        brandInBar
        data={{ ...data, filters: grids.selection }}
        years={listYears(LIXO_YEARS)}
        onChange={grids.onFiltersChange}
        onClear={reset}
        isDefault={isDefaultTerritorialFilters(grids.selection, LIXO_YEARS)}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("infra")}
        className={`${PROTO_TEXT} mx-auto w-full max-w-[1440px] px-20 pt-8 pb-10 max-[1100px]:px-8 max-[1100px]:pt-6 max-[700px]:px-4 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={
              showEmpty
                ? null
                : buildLixoAnalise({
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
            <LixoEmptyLayout
              {...grids}
              onReset={reset}
              resetLabel={describeDefaultPlaceLabel(LIXO_YEARS)}
            />
          ) : (
            <LixoGrids {...grids} />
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
