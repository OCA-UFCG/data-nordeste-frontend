"use client";

import { useMemo, useState } from "react";
import type { ImunizacaoCardProps } from "@/components/ImunizacaoDashboard/imunizacaoCardProps";
import {
  IMUNIZACAO_CARD_TITLES,
  IMUNIZACAO_INFO,
  IMUNIZACAO_MAP_LABEL,
  IMUNIZACAO_MAP_NOTE,
  IMUNIZACAO_POSTER_SUBTITLE,
  IMUNIZACAO_SOURCE,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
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
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { formatPercent } from "@/features/panels/format";
import { IMUNIZACAO_MAP_CLASSES } from "@/features/panels/imunizacao/imunizacaoMapClasses";
import type { ImunizacaoPanelData } from "@/features/panels/imunizacao/imunizacaoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const TITLE = IMUNIZACAO_CARD_TITLES.mapa;

// O cartaz de download: "Mapa da cobertura vacinal - {lugar}".
const POSTER_TEXTS: PanelMapPosterTexts = {
  name: TITLE.toLowerCase(),
  article: "da",
  subtitle: IMUNIZACAO_POSTER_SUBTITLE,
  source: IMUNIZACAO_SOURCE,
};

// Mesma altura do mapa da alfabetização e do perfil demográfico.
const MAP_BOX_CLASS =
  "h-[560px] rounded-[8px] max-[1000px]:h-[480px] max-[700px]:h-[360px]";

const formatCobertura = (value: number) => formatPercent(value);

// PERF: Maps memorizados — o PanelMap refaz a malha quando os `values` mudam de
// identidade, e os municípios só mudam numa nova carga.
const useMapValues = (data: ImunizacaoPanelData) => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.code, item.cobertura])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.sigla, item.cobertura])),
    [data.estados],
  );

  return { values, stateValues };
};

const useImunizacaoMapProps = (
  data: ImunizacaoPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => ({
  ...usePanelMapFilters(selection, onFiltersChange),
  ...useMapValues(data),
  indicator: "valores",
  classes: IMUNIZACAO_MAP_CLASSES,
  deepest: "municipio",
  label: IMUNIZACAO_MAP_LABEL,
  formatValue: formatCobertura,
  valueLabel: "Cobertura vacinal",
});

/**
 * Tela cheia do mapa. Fica no dashboard, não no card: o card pode ser montado
 * de novo e a tela cheia não pode fechar com isso.
 *
 * @example const mapView = useImunizacaoMapView(); <ImunizacaoMapCard {...card} mapView={mapView} />
 */
export const useImunizacaoMapView = () => {
  const [fullscreen, setFullscreen] = useState(false);

  return { fullscreen, setFullscreen };
};

export type ImunizacaoMapView = ReturnType<typeof useImunizacaoMapView>;

/**
 * Card "Cobertura vacinal": mapa dos municípios pela cobertura somando todas as
 * vacinas, nas classes do Figma, com a nota sobre coberturas acima de 100%.
 * Filtra o painel pelo zoom e pelo clique, como os outros mapas. Os valores
 * vêm do banco (`indicator="valores"`, sem geodado próprio).
 *
 * @example <ImunizacaoMapCard data={panel} place="Nordeste · 2025" state="ok" onRetry={retry} selection={filters} onFiltersChange={request} mapView={mapView} />
 */
export const ImunizacaoMapCard = ({
  selection,
  onFiltersChange,
  mapView,
  ...props
}: ImunizacaoCardProps & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  mapView: ImunizacaoMapView;
}) => {
  const { data, place, state } = props;
  const card = usePanelMapCard(IMUNIZACAO_SOURCE);
  const mapProps = useImunizacaoMapProps(data, selection, onFiltersChange);
  const subtitle = `Municípios · ${place}`;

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
          info={IMUNIZACAO_INFO.mapa}
          imageSource={card.imageSource}
          engine={card.engine}
          poster={panelMapPosterInput(mapProps, card.geodata, POSTER_TEXTS)}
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
      <p className="mt-3 text-[12px] leading-[18px] text-grey-800">
        {IMUNIZACAO_MAP_NOTE}
      </p>
    </ProtoCard>
  );
};
