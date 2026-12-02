"use client";

import { useMemo, useState } from "react";
import type { ExportacaoCardProps } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_VALUE_LABELS,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EChart } from "@/components/EChart/EChart";
import {
  MapLegend,
  MeshFallback,
  useMesh,
  useMousePointer,
} from "@/components/Panel/charts/mapParts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useCanvasChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoFullscreenButton } from "@/components/ProtoPanel/ProtoMapControls";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import {
  buildWorldMapOption,
  WORLD_MESH_URL,
  worldMapItems,
} from "@/features/panels/exportacao/worldMapOption";
import { registerChartMapFeatures } from "@/lib/echarts";

const MAP_NAME = "exportacao-mundo";

// Altura do mapa no Figma (~520 px no desktop); no celular, o mundo é largo e
// baixo, então a caixa segue a proporção dele.
const MAP_BOX_CLASS =
  "h-[460px] w-full max-[1000px]:h-[360px] max-[700px]:h-[220px]";

const LEGEND = EXPORTACAO_MAP_CLASSES.map((item) => ({
  max: item.upper,
  label: item.label,
  color: item.color,
}));

// Registra a malha no render: o efeito do EChart (filho) roda antes de um
// efeito aqui, como no `useRegionMap` dos mapas municipais.
const useWorldMesh = () => {
  const { status, features } = useMesh(WORLD_MESH_URL);

  if (status === "ready") registerChartMapFeatures(MAP_NAME, features);

  return status;
};

/**
 * Card "Destino das exportações" (aba Geral): o mapa-múndi com cada país na
 * cor da faixa do valor FOB recebido no mês, a legenda do Figma, a tela
 * cheia e o download da imagem.
 *
 * @example <ExportacaoMundoCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ExportacaoMundoCard = ({
  data,
  place,
  periodo,
  state,
  onRetry,
}: ExportacaoCardProps) => {
  const title = EXPORTACAO_CARD_TITLES.mundo;
  const subtitle = `Países · ${place} · ${periodo}`;
  const status = useWorldMesh();
  const canPan = useMousePointer();
  const { ref: mapRef, getSource } = useCanvasChart();
  const [fullscreen, setFullscreen] = useState(false);
  const option = useMemo(
    () =>
      buildWorldMapOption({
        mapName: MAP_NAME,
        items: worldMapItems(data.geral.paises),
        classes: EXPORTACAO_MAP_CLASSES,
        formatValue: (value) => formatDolares(value),
        valueLabel: EXPORTACAO_VALUE_LABELS.fob,
        canPan,
      }),
    [data.geral.paises, canPan],
  );
  const renderMap = (className: string) =>
    status === "ready" ? (
      <EChart
        option={option}
        label={`Mapa-múndi: ${title}`}
        className={className}
        renderer="canvas"
        morph={false}
      />
    ) : (
      <MeshFallback status={status} />
    );

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={subtitle}
      kind="map"
      bodyClassName="flex flex-col"
      overlay={
        <ProtoMapFullscreen
          open={fullscreen}
          onOpenChange={setFullscreen}
          title={title}
          subtitle={subtitle}
          legend={<MapLegend buckets={LEGEND} />}
          renderStage={renderMap}
        />
      }
      actions={
        <>
          <ProtoFullscreenButton
            disabled={state === "loading" || state === "error"}
            onClick={() => setFullscreen(true)}
          />
          <ProtoCardInfo title={title} text={EXPORTACAO_INFO.mundo} />
          <ProtoCardMenu title={title} chart={{ getSource }} />
        </>
      }
    >
      <div ref={mapRef}>{renderMap(MAP_BOX_CLASS)}</div>
      <MapLegend buckets={LEGEND} />
    </ProtoCard>
  );
};
