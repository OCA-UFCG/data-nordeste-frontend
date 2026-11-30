"use client";

import { useMemo, useState } from "react";
import type { SaudeCardProps } from "@/components/SaudeDashboard/saudeCardProps";
import {
  SAUDE_CARD_INFO,
  SAUDE_CARD_SOURCE,
  SAUDE_CARD_TITLES,
  SAUDE_VALUE_LABEL,
} from "@/components/SaudeDashboard/saudeTexts";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import { panelMapPosterInput } from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { formatPessoas } from "@/features/panels/format";
import { SAUDE_MAP_CLASSES } from "@/features/panels/saude/saudeClasses";
import type { SaudePanelData } from "@/features/panels/saude/saudePanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = SAUDE_CARD_TITLES.map;

// Altura fixa, como no PIB e na Aridez: o mapa só enquadra na troca de recorte.
const MAP_BOX_CLASS = "h-[480px] rounded-[8px] max-[1000px]:h-[400px]";

// O cartaz de download: "Mapa do número de estabelecimentos de saúde - {lugar}"
// (o título é "Mapa do {name}").
const POSTER_TEXTS = {
  name: "número de estabelecimentos de saúde",
  subtitle: TITLE,
  source: SAUDE_CARD_SOURCE,
};

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// Área e Ano, não com o zoom. Contagens se somam, então o hover por estado
// soma os municípios (sem `stateValues`).
const useSaudeMapProps = (
  data: SaudePanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.total])),
    [data.mapa],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatPessoas,
    valueLabel: SAUDE_VALUE_LABEL,
    label: `Mapa dos ${TITLE.toLowerCase()}`,
    values,
    classes: SAUDE_MAP_CLASSES,
  };
};

/**
 * Card "Estabelecimentos de saúde por município": cada município na cor da
 * faixa do seu número de estabelecimentos. Aproximar ou clicar no mapa troca
 * Estado e Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <SaudeMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const SaudeMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<SaudeCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const card = usePanelMapCard(SAUDE_CARD_SOURCE);
  const [fullscreen, setFullscreen] = useState(false);
  const mapProps = useSaudeMapProps(data, selection, onFiltersChange);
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
          info={<p>{SAUDE_CARD_INFO.map}</p>}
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
