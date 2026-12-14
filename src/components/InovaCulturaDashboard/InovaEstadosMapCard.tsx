"use client";

import type { ReactNode } from "react";
import { INOVA_CULTURA_IMAGE_SOURCE } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import type { PanelMapBubbles } from "@/components/PanelMap/usePanelMapBubbles";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import { formatNumber } from "@/features/panels/format";
import type { MapPosterLegendItem } from "@/features/panels/mapPosterData";

// O edital é de 2025 e não tem série: o ano só nomeia o campo do valor no
// mapa (`v2025`).
const INOVA_ANO = 2025;

// Caixa do mapa no Figma: 600 px no desktop, 480 em telas médias e 420 no
// celular. O mapa é mais alto que largo, então a altura é o que muda a escala.
const INOVA_MAP_BOX_CLASS =
  "h-[600px] rounded-[8px] max-[1000px]:h-[480px] max-[700px]:h-[420px]";

export type InovaEstadosMapCardProps = {
  titulo: string;
  subtitulo: string;
  info: string;

  // Cartaz: "Mapa do {nomeNoCartaz} - {lugar}".
  nomeNoCartaz: string;

  // Número de cada UF por sigla: pinta a UF e vai para a dica.
  valores: ReadonlyMap<string, number>;
  classes: readonly QgisClass[];
  valueLabel: string;

  // Mapa de selecionados: os círculos e a legenda do tamanho deles, na tela
  // e no cartaz.
  bubbles?: PanelMapBubbles;
  legend?: ReactNode;
  posterLegend?: MapPosterLegendItem[];

  // Selecionados: o card "Detalhes do projeto" no lugar da dica padrão.
  renderTooltip?: PanelMapProps["renderTooltip"];
  recorte: MapRecorte;
  onRecorteChange: (recorte: MapRecorte) => void;
  state: ProtoCardState;
  onRetry: () => void;
};

const inovaMapProps = (props: InovaEstadosMapCardProps): PanelMapProps => ({
  indicator: "valores",
  featureLevel: "estado",

  // WHY sem sigla com círculos: o número do círculo cairia sobre a sigla; o
  // print da revisão mostra o mapa de selecionados só com os círculos.
  stateLabels: !props.bubbles,

  // A BA e a PE de inscritos são vinho escuro: a sigla escura sumiria nelas.
  lightStateLabelsOnDark: true,
  area: "sudene",
  ano: INOVA_ANO,
  deepest: "estado",
  recorte: props.recorte,
  onRecorteChange: props.onRecorteChange,
  values: props.valores,
  classes: props.classes,
  bubbles: props.bubbles,
  legend: props.legend,
  renderTooltip: props.renderTooltip,
  formatValue: formatNumber,
  valueLabel: props.valueLabel,
  label: `Mapa: ${props.titulo}`,
});

/**
 * Card de mapa por UF do Inova Cultura (inscritos e selecionados): cada UF da
 * área da Sudene pintada pelas `classes`, com a sigla por cima, sobre o
 * basemap padrão ou satélite, e os círculos quando vêm. Clicar numa UF
 * aproxima; clicar fora volta à área toda.
 *
 * @example <InovaEstadosMapCard titulo="Inscritos por Estado" subtitulo="Área da Sudene" info="…" valores={new Map([["BA", 56]])} classes={classes} valueLabel="Projetos inscritos" recorte={{ uf: [], mun: [] }} onRecorteChange={setRecorte} state="ok" onRetry={retry} />
 */
export const InovaEstadosMapCard = (props: InovaEstadosMapCardProps) => (
  <ProtoValuesMapCard
    title={props.titulo}
    subtitle={props.subtitulo}
    info={props.info}
    source={INOVA_CULTURA_IMAGE_SOURCE}
    posterName={props.nomeNoCartaz}
    posterLegend={props.posterLegend}
    boxClassName={INOVA_MAP_BOX_CLASS}
    mapProps={inovaMapProps(props)}
    state={props.state}
    onRetry={props.onRetry}
  />
);
