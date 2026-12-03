"use client";

import { type Ref, useState } from "react";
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

/**
 * Card de mapa do Inova Cultura: o mapa dos estados (faixas ou bolhas), a
 * legenda, a tela cheia e o "Baixar imagem" pelo `<svg>` do mapa.
 *
 * @example <InovaMapCard titulo="Inscritos por estado" subtitulo="Nordeste" info="…" geometry={geo} modo="bolhas" valores={valores} classes={[]} destaque={null} rotuloValor="Projetos inscritos" legendaBolhas="Quanto maior o círculo, mais projetos" state="ok" onRetry={retry} />
 */
export const InovaMapCard = (props: InovaMapCardProps) => {
  const { titulo, subtitulo, info, geometry, state, onRetry } = props;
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
  const mapa = (svgRef?: Ref<SVGSVGElement>) =>
    geometry ? (
      <InovaUfMap
        geometry={geometry}
        modo={props.modo}
        valores={props.valores}
        classes={props.classes}
        destaque={props.destaque}
        rotuloValor={props.rotuloValor}
        label={`Mapa: ${titulo}`}
        svgRef={svgRef}
        className="h-full w-full"
      />
    ) : null;

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={titulo}
      subtitle={subtitulo}
      kind="map"
      bodyClassName="flex flex-col"
      overlay={
        <ProtoMapFullscreen
          open={fullscreen}
          onOpenChange={setFullscreen}
          title={titulo}
          subtitle={subtitulo}
          legend={legenda}
          renderStage={(frame) => (
            <div className={`${frame} bg-[#CFD3D4]`}>{mapa()}</div>
          )}
        />
      }
      actions={
        <>
          <ProtoFullscreenButton
            disabled={state !== "ok" || geometry === null}
            onClick={() => setFullscreen(true)}
          />
          <ProtoCardInfo title={titulo} text={info} />
          <ProtoCardMenu title={titulo} chart={chart} />
        </>
      }
    >
      {geometry ? (
        <>
          <div className={MAP_BOX_CLASS}>{mapa(chart.ref)}</div>
          {legenda}
        </>
      ) : (
        <ProtoCardNotice tone="error">
          Mapa indisponível no momento.
        </ProtoCardNotice>
      )}
    </ProtoCard>
  );
};
