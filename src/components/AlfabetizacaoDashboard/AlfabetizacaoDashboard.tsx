"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  AlfabetizacaoEmptyLayout,
  AlfabetizacaoGrids,
} from "@/components/AlfabetizacaoDashboard/AlfabetizacaoLayout";
import { useAlfabetizacaoMapView } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoMapCard";
import {
  ALFABETIZACAO_MACROTHEME,
  ALFABETIZACAO_TEXTS,
  type AlfabetizacaoTexts,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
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
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { usePendingFilters } from "@/components/ProtoPanel/usePendingFilters";
import { useProtoRetry } from "@/components/ProtoPanel/useProtoRetry";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { usePanelNavigation } from "@/components/Panel/filters/useTerritorialNavigation";
import { buildAlfabetizacaoAnalise } from "@/features/panels/alfabetizacao/alfabetizacaoAnalise";
import { resolveAlfabetizacaoCardStates } from "@/features/panels/alfabetizacao/alfabetizacaoCardState";
import {
  ALFABETIZACAO_GRUPOS,
  temSerieHistorica,
  type AlfabetizacaoGrupo,
  type AlfabetizacaoGrupoId,
} from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import type { AlfabetizacaoPanelData } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { buildAlfabetizacaoQuilombolaAnalise } from "@/features/panels/alfabetizacao/alfabetizacaoQuilombolaAnalise";
import { posterPlace } from "@/features/panels/mapPosterBuild";
import {
  buildTerritorialSearch,
  defaultTerritorialFilters,
  listYears,
  type TerritorialFilters,
  type YearRange,
} from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeDefaultPlaceLabel,
  describeTerritorialPlace,
  describeTerritorialShareChips,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const searchFor = (years: YearRange) => (filters: TerritorialFilters) =>
  buildTerritorialSearch(filters, years);

// O link de compartilhar leva os filtros da carga atual, com o caminho da página.
const useCardMenuValue = (
  data: AlfabetizacaoPanelData,
  { pathname, grupo, texts }: PanelIdentity & { pathname: string },
  catalogHref: string | null,
  { macroTheme = ALFABETIZACAO_MACROTHEME, updatedAt }: PosterPanelInfo,
): ProtoCardMenuContextValue =>
  useMemo(
    () => ({
      share: {
        path: `${pathname}${searchFor(grupo.years)(data.filters)}`,
        chips: describeTerritorialShareChips(data),
      },
      catalogHref,
      imageSource: texts.cardSource,
      poster: buildPosterBase({
        macroTheme,
        icon: "book",
        tone: "educacao",
        updatedAt,
        place: posterPlace(data),
        chips: describeTerritorialShareChips(data),
      }),
    }),
    [data, pathname, grupo, texts, catalogHref, macroTheme, updatedAt],
  );

// O quilombola usa o modelo do time de dados (02/12/2026); o indígena segue
// com o texto do protótipo até chegar o modelo dele.
const buildAnalise = (
  data: AlfabetizacaoPanelData,
  grupo: AlfabetizacaoGrupo,
  place: string,
) =>
  grupo.id === "quilombola"
    ? buildAlfabetizacaoQuilombolaAnalise({
        data,
        place: describeSelectedTerritory(data),
        placeFull: place,
      })
    : buildAlfabetizacaoAnalise(
        { ...data, ano: data.filters.ano, pessoas: grupo.pessoas },
        place,
      );

// A população do painel: a consulta (anos) e os textos.
type PanelIdentity = { grupo: AlfabetizacaoGrupo; texts: AlfabetizacaoTexts };

// Navegação, estados dos cards e o que a grade recebe.
const useAlfabetizacaoLayout = (
  data: AlfabetizacaoPanelData,
  failed: boolean,
  { grupo, texts }: PanelIdentity,
) => {
  const years = grupo.years;

  // A busca fica estável entre renders: o `applyFilters` depende dela.
  const buildSearch = useMemo(() => searchFor(years), [years]);
  const { isPending, pathname, applyFilters } = usePanelNavigation(buildSearch);
  const { retrying, retry } = useProtoRetry();
  const mapView = useAlfabetizacaoMapView();
  const { pending, selection, request } = usePendingFilters(
    data.filters,
    applyFilters,
    isPending,
  );
  const reset = () => request(defaultTerritorialFilters(years));
  const states = resolveAlfabetizacaoCardStates(
    { failed, retrying, pending },
    data.filters,
    grupo.id === "quilombola",
  );
  const place = describeTerritorialPlace(data);
  const grids = {
    data,
    selection,
    mapView,
    place,
    texts,
    withSerie: temSerieHistorica(grupo),
    states,
    onRetry: retry,
    onFiltersChange: request,
  };

  return { pathname, grids, reset };
};

/**
 * Painel de alfabetização de uma população (`grupo`: quilombola ou indígena)
 * no formato dos painéis nativos: barra de filtros (o Ano só aparece com mais
 * de um censo), "Veja mais", grade do Figma e o botão do catálogo. `failed`: a
 * consulta falhou e os cards mostram o erro com "Tentar de novo". Sem a
 * população no recorte, mostra o aviso e o mapa.
 *
 * @example <AlfabetizacaoDashboard grupo="indigena" data={panel} catalogHref="/catalog?category=educacao" macroTheme="Educação" updatedAt="08/2026" />
 */
export const AlfabetizacaoDashboard = ({
  grupo: grupoId,
  data,
  failed = false,
  catalogHref,
  macroTheme,
  updatedAt,
}: PosterPanelInfo & {
  grupo: AlfabetizacaoGrupoId;
  data: AlfabetizacaoPanelData;
  failed?: boolean;
  catalogHref: string | null;
}) => {
  const grupo = ALFABETIZACAO_GRUPOS[grupoId];
  const texts = ALFABETIZACAO_TEXTS[grupoId];
  const years = grupo.years;
  const sticky = useProtoSticky();
  const { pathname, grids, reset } = useAlfabetizacaoLayout(data, failed, {
    grupo,
    texts,
  });
  const cardMenu = useCardMenuValue(
    data,
    { pathname, grupo, texts },
    catalogHref,
    { macroTheme, updatedAt },
  );
  const showEmpty = !failed && data.grupo.populacao === 0;

  return (
    <ProtoToneContext.Provider value="educacao">
      <ProtoTerritorialFilters
        brand={{ icon: "book", title: texts.barTitle }}
        brandInBar
        data={{ ...data, filters: grids.selection }}
        years={listYears(years)}
        onChange={grids.onFiltersChange}
        onClear={reset}
        isDefault={isDefaultTerritorialFilters(grids.selection, years)}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("educacao")}
        className={`${PROTO_TEXT} mx-auto w-full max-w-[1440px] px-20 pt-8 pb-10 max-[1100px]:px-8 max-[1100px]:pt-6 max-[700px]:px-4 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={showEmpty ? null : buildAnalise(data, grupo, grids.place)}
            state={grids.states.comparativo}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <AlfabetizacaoEmptyLayout
              {...grids}
              onReset={reset}
              resetLabel={describeDefaultPlaceLabel(years)}
            />
          ) : (
            <AlfabetizacaoGrids {...grids} />
          )}
        </ProtoCardMenuContext.Provider>
        <p className="mt-4 text-xs leading-4 text-grey-1100">
          {texts.dataSource}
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
