"use client";

import Link from "next/link";
import { useMemo } from "react";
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
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import {
  ProtoCardMenuContext,
  type ProtoCardMenuContextValue,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  buildPosterBase,
  type PosterPanelInfo,
} from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { buildAnalfabetismoAnalise } from "@/features/panels/analfabetismo/analfabetismoAnalise";
import {
  type AnalfabetismoCardStates,
  resolveAnalfabetismoCardStates,
} from "@/features/panels/analfabetismo/analfabetismoCardState";
import {
  ANALFABETISMO_YEAR_RANGE,
  type AnalfabetismoPanelData,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import { posterPlace } from "@/features/panels/mapPosterBuild";
import {
  buildTerritorialSearch,
  defaultTerritorialFilters,
  listYears,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  describeTerritorialShareChips,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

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

const buildAnalfabetismoSearch = (filters: TerritorialFilters): string =>
  buildTerritorialSearch(filters, ANALFABETISMO_YEAR_RANGE);

// O link de compartilhar leva os filtros da carga atual, com o caminho da página.
const useCardMenuValue = (
  data: AnalfabetismoPanelData,
  pathname: string,
  catalogHref: string | null,
  { macroTheme = ANALFABETISMO_MACROTHEME, updatedAt }: PosterPanelInfo,
): ProtoCardMenuContextValue =>
  useMemo(
    () => ({
      share: {
        path: `${pathname}${buildAnalfabetismoSearch(data.filters)}`,
        chips: describeTerritorialShareChips(data),
      },
      catalogHref,
      imageSource: ANALFABETISMO_CARD_SOURCE,
      poster: buildPosterBase({
        macroTheme,
        icon: ANALFABETISMO_ICON,
        tone: "educacao",
        updatedAt,
        place: posterPlace(data),
        chips: describeTerritorialShareChips(data),
      }),
    }),
    [data, pathname, catalogHref, macroTheme, updatedAt],
  );

const usePanelState = (
  data: AnalfabetismoPanelData,
  { failed, loading }: { failed: boolean; loading: boolean },
) => {
  const { isPending, pathname, applyFilters } = usePanelNavigation(
    buildAnalfabetismoSearch,
  );
  const { retrying, retry } = useProtoRetry();
  const { pending, selection, request } = usePendingFilters(
    data.filters,
    applyFilters,
    isPending,
  );
  const states = loading
    ? LOADING_STATES
    : resolveAnalfabetismoCardStates(
        { failed, retrying, pending },
        data.filters,
      );
  const reset = () =>
    request(defaultTerritorialFilters(ANALFABETISMO_YEAR_RANGE));

  return { pathname, retry, selection, request, states, reset };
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
  macroTheme,
  updatedAt,
}: PosterPanelInfo & {
  data: AnalfabetismoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = usePanelState(data, { failed, loading });
  const sticky = useProtoSticky();
  const cardMenu = useCardMenuValue(data, panel.pathname, catalogHref, {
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
        {showEmpty ? null : (
          <div className="mb-6 max-[700px]:mb-4">
            <ProtoVejaMais analysis={analysis} state={panel.states.bigNumber} />
          </div>
        )}
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <AnalfabetismoEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <AnalfabetismoGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <p className="mt-4 text-xs leading-4 text-grey-1100">
          {ANALFABETISMO_SOURCE}
        </p>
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
