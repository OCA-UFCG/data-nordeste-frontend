"use client";

import { useMemo, useState } from "react";
import {
  cardSubtitle,
  type AlfabetizacaoCardProps,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoCardProps";
import {
  ALFABETIZACAO_CARD_TITLES,
  type AlfabetizacaoTexts,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import {
  panelMapPosterInput,
  type PanelMapPosterTexts,
} from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import type { AlfabetizacaoPanelData } from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { formatPercent } from "@/features/panels/format";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const TITLE = ALFABETIZACAO_CARD_TITLES.mapa;

// O cartaz de download: "Mapa da Taxa de alfabetização - {lugar}".
// "Mapa da taxa de alfabetização - {lugar}".
const posterTexts = (texts: AlfabetizacaoTexts): PanelMapPosterTexts => ({
  name: TITLE.toLowerCase(),
  article: "da",
  subtitle: texts.posterSubtitle,
  source: texts.cardSource,
});

// Mesma altura do mapa do perfil demográfico.
const MAP_BOX_CLASS =
  "h-[560px] rounded-[8px] max-[1000px]:h-[480px] max-[700px]:h-[360px]";

// INTENTIONAL: duas casas, a precisão com que o mapa classifica. Com uma,
// Quiterianópolis-CE (65,04%) aparecia "65,0%" na classe "65,01% a 80%". O
// Figma não desenha o tooltip; os cards seguem com uma casa.
const formatTaxa = (value: number) => formatPercent(value, 2);

// PERF: Maps memorizados — o PanelMap refaz a malha quando os `values` mudam de
// identidade, e os municípios só mudam numa nova carga.
const useMapValues = (data: AlfabetizacaoPanelData) => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.code, item.taxa])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.sigla, item.taxaMapa])),
    [data.estados],
  );

  return { values, stateValues };
};

const useAlfabetizacaoMapProps = (
  data: AlfabetizacaoPanelData,
  texts: AlfabetizacaoTexts,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => ({
  ...usePanelMapFilters(selection, onFiltersChange),
  ...useMapValues(data),
  indicator: "valores",
  classes: texts.mapClasses,
  noDataLabel: texts.mapNoDataLabel,
  deepest: "municipio",
  label: texts.mapLabel,
  formatValue: formatTaxa,
  valueLabel: "Taxa de alfabetização",
});

/**
 * Tela cheia do mapa. Fica no dashboard, não no card: o card pode ser montado
 * de novo (aviso de dados vazios) e a tela cheia não pode fechar com isso.
 *
 * @example const mapView = useAlfabetizacaoMapView(); <AlfabetizacaoMapCard {...card} mapView={mapView} />
 */
export const useAlfabetizacaoMapView = () => {
  const [fullscreen, setFullscreen] = useState(false);

  return { fullscreen, setFullscreen };
};

export type AlfabetizacaoMapView = ReturnType<typeof useAlfabetizacaoMapView>;

/**
 * Card "Taxa de alfabetização": mapa dos municípios com a população do painel,
 * nas classes do Figma; filtra o painel pelo zoom e pelo clique, como os
 * outros mapas. Os valores vêm do banco (`indicator="valores"`, sem geodado próprio).
 *
 * @example <AlfabetizacaoMapCard data={panel} place="Nordeste" texts={texts} state="ok" onRetry={retry} selection={filters} onFiltersChange={request} mapView={mapView} />
 */
export const AlfabetizacaoMapCard = ({
  selection,
  onFiltersChange,
  mapView,
  ...props
}: AlfabetizacaoCardProps & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  mapView: AlfabetizacaoMapView;
}) => {
  const { data, place, texts, state } = props;
  const card = usePanelMapCard(texts.cardSource);
  const mapProps = useAlfabetizacaoMapProps(
    data,
    texts,
    selection,
    onFiltersChange,
  );
  const subtitle = `Municípios · ${cardSubtitle(place, data.filters.ano)}`;

  return (
    <ProtoCard
      title={TITLE}
      subtitle={subtitle}
      kind="map"
      skeleton={<PanelMapSkeleton boxClassName={MAP_BOX_CLASS} />}
      state={state}
      onRetry={props.onRetry}
      bodyClassName="flex flex-col"
      actions={
        <PanelMapCardActions
          title={TITLE}
          info={protoInfoContent(texts.info.mapa)}
          imageSource={card.imageSource}
          engine={card.engine}
          poster={panelMapPosterInput(
            mapProps,
            card.geodata,
            posterTexts(texts),
          )}
          disabled={state !== "ok"}
          onOpenFullscreen={() => mapView.setFullscreen(true)}
        />
      }
      overlay={
        <ProtoMapFullscreen
          open={mapView.fullscreen}
          onOpenChange={mapView.setFullscreen}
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
    >
      <PanelMap {...mapProps} {...card.mapBinding} className={MAP_BOX_CLASS} />
    </ProtoCard>
  );
};
