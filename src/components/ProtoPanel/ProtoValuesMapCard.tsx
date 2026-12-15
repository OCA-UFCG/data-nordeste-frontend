"use client";

import { type ReactNode, useState } from "react";
import { PanelMap, type PanelMapProps } from "@/components/PanelMap/PanelMap";
import { PanelMapCardActions } from "@/components/PanelMap/PanelMapCardActions";
import { panelMapPosterInput } from "@/components/PanelMap/panelMapPoster";
import { PanelMapSkeleton } from "@/components/PanelMap/PanelMapSkeleton";
import { PANEL_MAP_HINT } from "@/components/PanelMap/panelMapTexts";
import { usePanelMapCard } from "@/components/PanelMap/usePanelMapCard";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import type { MapPosterLegendItem } from "@/features/panels/mapPosterData";

// Altura fixa, como no PIB e na Aridez: o mapa só enquadra na troca de recorte.
const MAP_BOX_CLASS = "h-[480px] rounded-[8px] max-[1000px]:h-[400px]";

// Na grade do Perfil, o card do mapa estica até a altura da coluna ao lado.
export const PROTO_MAP_FILL_CLASS =
  "min-h-[480px] flex-1 rounded-[8px] max-[1000px]:h-[400px] max-[1000px]:min-h-0 max-[1000px]:flex-none";

export type ProtoValuesMapCardProps = {
  title: string;
  subtitle: string;

  // Texto simples vira um parágrafo; JSX (parágrafos e listas de faixas) passa
  // como está.
  info: ReactNode;

  // Fonte da imagem baixada ("Fonte: IBGE, Censo 2022 · Data Nordeste").
  source: string;

  // Cartaz de download: "Mapa do {posterName} - {lugar}".
  posterName: string;

  // Caixa do mapa; padrão: 480 px fixos (400 abaixo de 1000 px).
  boxClassName?: string;

  // Legenda do cartaz no lugar das faixas (ex.: a do tamanho dos círculos).
  posterLegend?: MapPosterLegendItem[];
  mapProps: PanelMapProps;
  state: ProtoCardState;
  onRetry: () => void;
};

/**
 * Card de mapa dos painéis que pintam cada município com valores do banco
 * (indicador `valores` do PanelMap): o mapa, a tela cheia, o ⓘ e o download
 * da imagem. Quem usa monta só os `mapProps` (valores, classes, rótulos).
 *
 * @example <ProtoValuesMapCard title="Porcentagem sobre a população geral" subtitle="Municípios · Nordeste · 2022" info="…" source="Fonte: IBGE · Data Nordeste" posterName="percentual de pessoas quilombolas" mapProps={mapProps} state="ok" onRetry={retry} />
 */
export const ProtoValuesMapCard = ({
  title,
  subtitle,
  info,
  source,
  posterName,
  mapProps,
  boxClassName = MAP_BOX_CLASS,
  posterLegend,
  state,
  onRetry,
}: ProtoValuesMapCardProps) => {
  const card = usePanelMapCard(source, mapProps.variant === "flat");
  const [fullscreen, setFullscreen] = useState(false);
  const poster = {
    name: posterName,
    subtitle: title,
    source,
    ...(posterLegend ? { legend: posterLegend } : {}),
  };

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={subtitle}
      kind="map"
      skeleton={<PanelMapSkeleton boxClassName={boxClassName} />}
      bodyClassName="flex flex-col"
      overlay={
        <ProtoMapFullscreen
          open={fullscreen}
          onOpenChange={setFullscreen}
          title={title}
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
          title={title}
          info={typeof info === "string" ? <p>{info}</p> : info}
          imageSource={card.imageSource}
          engine={card.engine}
          poster={panelMapPosterInput(mapProps, card.geodata, poster)}
          disabled={state === "loading" || state === "error"}
          onOpenFullscreen={() => setFullscreen(true)}
        />
      }
    >
      <PanelMap {...mapProps} {...card.mapBinding} className={boxClassName} />
    </ProtoCard>
  );
};
