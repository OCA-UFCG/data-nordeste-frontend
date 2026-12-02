"use client";

import { useMemo, useState } from "react";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import { panelMapPosterInput } from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import type { RuaCardProps } from "@/components/RuaDashboard/ruaCardProps";
import {
  RUA_CARD_INFO,
  RUA_CARD_SOURCE,
  RUA_CARD_TITLES,
  RUA_VALUE_LABELS,
} from "@/components/RuaDashboard/ruaTexts";
import { formatPessoas } from "@/features/panels/format";
import { RUA_MAP_CLASSES } from "@/features/panels/rua/ruaClasses";
import type { RuaPanelData } from "@/features/panels/rua/ruaPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = RUA_CARD_TITLES.map;

// Altura fixa, como nos outros painéis: o mapa só enquadra na troca de
// recorte. Mais alto que o do Saúde: ao lado vão dois cards empilhados
// (renda e top 5), como no Perfil e na Alfabetização.
const MAP_BOX_CLASS =
  "h-[560px] rounded-[8px] max-[1000px]:h-[480px] max-[700px]:h-[360px]";

// O cartaz de download: "Mapa do número de pessoas em situação de rua - {lugar}"
// (o título é "Mapa do {name}").
const POSTER_TEXTS = {
  name: "número de pessoas em situação de rua",
  subtitle: TITLE,
  source: RUA_CARD_SOURCE,
};

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// Área e Ano, não com o zoom. Contagens se somam, então o hover por estado
// soma os municípios (sem `stateValues`).
const useRuaMapProps = (
  data: RuaPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.pessoas])),
    [data.mapa],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatPessoas,
    valueLabel: RUA_VALUE_LABELS.pessoas,
    label: `Mapa das ${TITLE.toLowerCase()}`,
    values,
    classes: RUA_MAP_CLASSES,
  };
};

/**
 * Card "Pessoas em situação de rua" por município: cada município na cor da
 * faixa do seu número de pessoas. Aproximar ou clicar no mapa troca Estado e
 * Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <RuaMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const RuaMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<RuaCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const card = usePanelMapCard(RUA_CARD_SOURCE);
  const [fullscreen, setFullscreen] = useState(false);
  const mapProps = useRuaMapProps(data, selection, onFiltersChange);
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
          info={<p>{RUA_CARD_INFO.map}</p>}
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
