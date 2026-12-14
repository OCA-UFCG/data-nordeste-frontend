"use client";

import { useMemo, useState } from "react";
import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_SOURCE,
  ANALFABETISMO_CARD_TITLES,
  ANALFABETISMO_VALUE_LABEL,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import { panelMapPosterInput } from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  analfabetismoMapClasses,
  mediaNacionalNote,
} from "@/features/panels/analfabetismo/analfabetismoClasses";
import { formatTaxa } from "@/features/panels/analfabetismo/analfabetismoFormat";
import type { AnalfabetismoPanelData } from "@/features/panels/analfabetismo/analfabetismoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = ANALFABETISMO_CARD_TITLES.map;

// Altura fixa, como no PIB e na Aridez: o mapa só enquadra na troca de recorte.
const MAP_BOX_CLASS = "h-[480px] rounded-[8px] max-[1000px]:h-[400px]";

// O cartaz de download: "Mapa do analfabetismo - {lugar}" (o título é
// "Mapa do {name}").
const POSTER_TEXTS = {
  name: "analfabetismo",
  subtitle: `${TITLE} por município`,
  source: ANALFABETISMO_CARD_SOURCE,
};

// Os números saem de todos os municípios e estados da área (`data.mapa`,
// `data.estados`): só mudam com Área e Ano, não com o zoom.
const useAnalfabetismoMapProps = (
  data: AnalfabetismoPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.taxa])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.uf, item.taxa])),
    [data.estados],
  );
  const classes = useMemo(
    () =>
      data.mediaNacional === null
        ? []
        : analfabetismoMapClasses(data.mediaNacional),
    [data.mediaNacional],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatTaxa,
    valueLabel: ANALFABETISMO_VALUE_LABEL,
    label: `Mapa da ${TITLE.toLowerCase()} por município`,
    values,
    stateValues,
    classes,
  };
};

// Feedback dos painéis (12/2026), mapa item 1: a média do ano fica numa frase
// em cinza abaixo da legenda, e não mais na pílula "≤ Média Nacional".
const MediaNacionalNote = ({ data }: { data: AnalfabetismoPanelData }) =>
  data.mediaNacional === null ? null : (
    <p className="mt-2 text-xs leading-5 text-[#595557]">
      {mediaNacionalNote(data.filters.ano, data.mediaNacional)}
    </p>
  );

/**
 * Card "Taxa de analfabetismo": cada município na cor da sua taxa em relação
 * à média nacional do ano. Aproximar ou clicar no mapa troca Estado e
 * Município no filtro do painel, pelo mesmo caminho da barra de filtros.
 *
 * @example <AnalfabetismoMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const AnalfabetismoMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<AnalfabetismoCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const card = usePanelMapCard(ANALFABETISMO_CARD_SOURCE);
  const [fullscreen, setFullscreen] = useState(false);
  const mapProps = useAnalfabetismoMapProps(data, selection, onFiltersChange);
  const subtitle = `Municípios · ${areaLabel(selection.area)} · ${selection.ano}`;

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={TITLE}
      subtitle={subtitle}
      kind="map"
      skeleton={<PanelMapSkeleton boxClassName={MAP_BOX_CLASS} />}
      bodyClassName="flex flex-col"
      overlay={
        <ProtoMapFullscreen
          open={fullscreen}
          onOpenChange={setFullscreen}
          title={TITLE}
          subtitle={subtitle}
          hint={PANEL_MAP_HINT}
          renderStage={(frame) => (
            <PanelMap
              {...mapProps}
              {...card.fullscreenBinding}
              className={frame}
            />
          )}
        />
      }
      actions={
        <PanelMapCardActions
          title={TITLE}
          info={protoInfoContent(ANALFABETISMO_CARD_INFO.map)}
          imageSource={card.imageSource}
          engine={card.engine}
          poster={panelMapPosterInput(mapProps, card.geodata, POSTER_TEXTS)}
          disabled={state === "loading" || state === "error"}
          onOpenFullscreen={() => setFullscreen(true)}
        />
      }
    >
      <PanelMap {...mapProps} {...card.mapBinding} className={MAP_BOX_CLASS} />
      <MediaNacionalNote data={data} />
    </ProtoCard>
  );
};
