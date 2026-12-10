"use client";

import { type ReactNode, type Ref, useState } from "react";
import {
  type InovaUfMapModo,
  InovaUfMap,
} from "@/components/InovaCulturaDashboard/InovaUfMap";
import { MapLegend } from "@/components/Panel/charts/mapParts";
import {
  ProtoCard,
  type ProtoCardState,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoFullscreenButton } from "@/components/ProtoPanel/ProtoMapControls";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import type { ChoroplethBucket } from "@/features/panels/choropleth";
import {
  type InovaMapClass,
  legendaInova,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import type { UfMapGeometry } from "@/features/panels/inovaCultura/ufMapGeometry";

// Caixa do mapa no Figma: 600 px no desktop, 480 px em telas médias e 420 px no
// celular. O mapa é mais alto que largo, então a altura é o que muda a escala.
const MAP_BOX_CLASS =
  "h-[600px] w-full overflow-hidden rounded-[4px] bg-[#CFD3D4] max-[1000px]:h-[480px] max-[700px]:h-[420px]";

// Cor do círculo do modo bolhas (o vinho do Figma), usada na legenda.
const BOLHA_COLOR = "#993F35";

export type InovaMapCardProps = {
  titulo: string;
  subtitulo: string;
  info: string;
  geometry: UfMapGeometry | null;
  modo: InovaUfMapModo;
  valores: ReadonlyMap<string, number>;
  classes: readonly InovaMapClass[];
  destaque: string | null;
  rotuloValor: string;

  // Detalhe dos projetos na dica do mapa (só o card de selecionados).
  projetos?: ReadonlyMap<string, InovaProjeto[]>;
  legendaBolhas: string;
  state: ProtoCardState;
  onRetry: () => void;
};

// WHY faixa "Mais de" única no modo bolhas: a legenda de bolhas não tem faixas,
// então um único item com o texto explicando o tamanho do círculo.
const legendaDoMapa = (
  modo: InovaUfMapModo,
  classes: readonly InovaMapClass[],
  valores: ReadonlyMap<string, number>,
  legendaBolhas: string,
): ChoroplethBucket[] => {
  if (modo === "classes") return legendaInova(classes, [...valores.values()]);

  return [{ max: Infinity, label: legendaBolhas, color: BOLHA_COLOR }];
};

type MapCardChart = ReturnType<typeof useSvgChart>;

// Mapa do card: o `InovaUfMap` com o rótulo e a cor do card. Usado no corpo e
// na tela cheia; só o corpo recebe o `ref` do `<svg>` para o "Baixar imagem".
const renderInovaMapa = (
  card: InovaMapCardProps,
  svgRef?: Ref<SVGSVGElement>,
) =>
  card.geometry ? (
    <InovaUfMap
      geometry={card.geometry}
      modo={card.modo}
      valores={card.valores}
      classes={card.classes}
      destaque={card.destaque}
      rotuloValor={card.rotuloValor}
      projetos={card.projetos}
      label={`Mapa: ${card.titulo}`}
      svgRef={svgRef}
      className="h-full w-full"
    />
  ) : null;

const MapCardActions = ({
  card,
  chart,
  onFullscreen,
}: {
  card: InovaMapCardProps;
  chart: MapCardChart;
  onFullscreen: () => void;
}) => (
  <>
    <ProtoFullscreenButton
      disabled={card.state !== "ok" || card.geometry === null}
      onClick={onFullscreen}
    />
    <ProtoCardInfo title={card.titulo} text={card.info} />
    <ProtoCardMenu title={card.titulo} chart={chart} />
  </>
);

const MapCardBody = ({
  card,
  chart,
  legenda,
}: {
  card: InovaMapCardProps;
  chart: MapCardChart;
  legenda: ReactNode;
}) => {
  if (!card.geometry) {
    return (
      <ProtoCardNotice tone="error">
        Mapa indisponível no momento.
      </ProtoCardNotice>
    );
  }

  return (
    <>
      <div className={MAP_BOX_CLASS}>{renderInovaMapa(card, chart.ref)}</div>
      {legenda}
    </>
  );
};

const MapCardFullscreen = ({
  card,
  open,
  onOpenChange,
  legenda,
}: {
  card: InovaMapCardProps;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  legenda: ReactNode;
}) => (
  <ProtoMapFullscreen
    open={open}
    onOpenChange={onOpenChange}
    title={card.titulo}
    subtitle={card.subtitulo}
    legend={legenda}
    renderStage={(frame) => (
      <div className={`${frame} bg-[#CFD3D4]`}>{renderInovaMapa(card)}</div>
    )}
  />
);

/**
 * Card de mapa do Inova Cultura: o mapa dos estados (faixas ou bolhas), a
 * legenda, a tela cheia e o "Baixar imagem" pelo `<svg>` do mapa.
 *
 * @example <InovaMapCard titulo="Inscritos por estado" subtitulo="Nordeste" info="…" geometry={geo} modo="bolhas" valores={valores} classes={[]} destaque={null} rotuloValor="Projetos inscritos" legendaBolhas="Quanto maior o círculo, mais projetos" state="ok" onRetry={retry} />
 */
export const InovaMapCard = (props: InovaMapCardProps) => {
  const chart = useSvgChart();
  const [fullscreen, setFullscreen] = useState(false);
  const legenda = (
    <MapLegend
      buckets={legendaDoMapa(
        props.modo,
        props.classes,
        props.valores,
        props.legendaBolhas,
      )}
    />
  );

  return (
    <ProtoCard
      state={props.state}
      onRetry={props.onRetry}
      title={props.titulo}
      subtitle={props.subtitulo}
      kind="map"
      bodyClassName="flex flex-col"
      overlay={
        <MapCardFullscreen
          card={props}
          open={fullscreen}
          onOpenChange={setFullscreen}
          legenda={legenda}
        />
      }
      actions={
        <MapCardActions
          card={props}
          chart={chart}
          onFullscreen={() => setFullscreen(true)}
        />
      }
    >
      <MapCardBody card={props} chart={chart} legenda={legenda} />
    </ProtoCard>
  );
};
