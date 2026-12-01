"use client";

import { useMemo, useState } from "react";
import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import {
  MORTALIDADE_CARD_INFO,
  MORTALIDADE_CARD_SOURCE,
  MORTALIDADE_CARD_TITLES,
  MORTALIDADE_VALUE_LABELS,
} from "@/components/MortalidadeDashboard/mortalidadeTexts";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import { panelMapPosterInput } from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";
import { mortalidadeTaxaPorEstado } from "@/features/panels/mortalidade/mortalidadeEstados";
import { formatTaxaMortalidade } from "@/features/panels/mortalidade/mortalidadeFormat";
import type { MortalidadePanelData } from "@/features/panels/mortalidade/mortalidadePanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = MORTALIDADE_CARD_TITLES.map;

// No Figma o card do mapa tem a altura dos dois cards empilhados ao lado: a
// caixa cresce até ela (mínimo de 560 px, a do Figma). Numa coluna só (abaixo
// de 1000 px), volta à altura fixa dos outros painéis.
const MAP_BOX_CLASS =
  "min-h-[560px] flex-1 rounded-[8px] max-[1000px]:h-[400px] max-[1000px]:min-h-0 max-[1000px]:flex-none";

// O cartaz de download: "Mapa da mortalidade infantil - {lugar}" (o título é
// "Mapa do {name}", então o nome leva o artigo).
const POSTER_TEXTS = {
  name: "taxa de mortalidade infantil",
  subtitle: TITLE,
  source: MORTALIDADE_CARD_SOURCE,
};

// Município sem nascido vivo não tem taxa e fica "sem dado" no mapa.
const taxaPorMunicipio = (mapa: MortalidadePanelData["mapa"]) =>
  new Map(
    mapa.flatMap((item) =>
      item.taxa === null ? [] : [[item.cdMun, item.taxa] as const],
    ),
  );

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// Área e Ano, não com o zoom. IMPORTANT: taxa não se soma; o hover do estado
// usa `stateValues` (a taxa das somas), não a soma das taxas municipais.
const useMortalidadeMapProps = (
  data: MortalidadePanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(() => taxaPorMunicipio(data.mapa), [data.mapa]);
  const stateValues = useMemo(
    () => mortalidadeTaxaPorEstado(data.mapa),
    [data.mapa],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatTaxaMortalidade,
    valueLabel: MORTALIDADE_VALUE_LABELS.taxa,
    label: `Mapa da ${TITLE.toLowerCase()}`,
    values,
    stateValues,
    classes: MORTALIDADE_MAP_CLASSES,
  };
};

/**
 * Card "Taxa de mortalidade infantil por município": cada município na cor da
 * faixa da sua taxa. Aproximar ou clicar no mapa troca Estado e Município no
 * filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <MortalidadeMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const MortalidadeMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<MortalidadeCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const card = usePanelMapCard(MORTALIDADE_CARD_SOURCE);
  const [fullscreen, setFullscreen] = useState(false);
  const mapProps = useMortalidadeMapProps(data, selection, onFiltersChange);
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
          info={<p>{MORTALIDADE_CARD_INFO.map}</p>}
          imageSource={card.imageSource}
          engine={card.engine}
          poster={panelMapPosterInput(mapProps, card.geodata, POSTER_TEXTS)}
          disabled={state === "loading" || state === "error"}
          onOpenFullscreen={() => setFullscreen(true)}
        />
      }
    >
      <PanelMap {...mapProps} {...card.mapBinding} className={MAP_BOX_CLASS} />
    </ProtoCard>
  );
};
