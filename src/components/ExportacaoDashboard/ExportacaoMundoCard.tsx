"use client";

import { useContext, useMemo, useState } from "react";
import type { ExportacaoCardProps } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_VALUE_LABELS,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { WorldGlobeCanvas } from "@/components/ExportacaoDashboard/WorldGlobeCanvas";
import { WorldBasemapMap } from "@/components/ExportacaoDashboard/WorldBasemapMap";
import {
  MapLegend,
  MeshFallback,
  useMesh,
} from "@/components/Panel/charts/mapParts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { panelMapImageSource } from "@/components/PanelMap/panelMapTexts";
import { DEFAULT_BASEMAP } from "@/components/PanelMap/usePanelMapEngine";
import {
  ProtoCardMenu,
  ProtoCardMenuContext,
  useCanvasChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoFullscreenButton } from "@/components/ProtoPanel/ProtoMapControls";
import { ProtoMapFullscreen } from "@/components/ProtoPanel/ProtoMapFullscreen";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import {
  WORLD_MESH_URL,
  WORLD_NO_DATA_COLOR,
  worldMapItems,
  worldMapPaint,
  worldMapTooltip,
} from "@/features/panels/exportacao/worldMapItems";
import type { WorldFeature } from "@/features/panels/exportacao/worldProjection";
import type { BasemapKind } from "@/lib/panelMap/basemaps";

// Altura do mapa no Figma (~520 px no desktop); no celular, o mundo é largo e
// baixo, então a caixa segue a proporção dele.
const MAP_BOX_CLASS =
  "h-[460px] w-full max-[1000px]:h-[360px] max-[700px]:h-[220px]";

// Feedback dos painéis (12/2026), ajuste geral 4a: o cinza dos países sem
// exportação no recorte ganha nome, no fim da legenda.
const LEGEND = [
  ...EXPORTACAO_MAP_CLASSES.map((item) => ({
    max: item.upper,
    label: item.label,
    color: item.color,
  })),
  {
    max: Number.POSITIVE_INFINITY,
    label: "Sem registro",
    color: WORLD_NO_DATA_COLOR,
  },
];

// "mapa": MapLibre com os basemaps dos painéis; "globo": ortográfica no d3-geo.
type WorldMapChoice = "mapa" | "globo";

const WORLD_MODES: { mode: WorldMapChoice; label: string }[] = [
  { mode: "mapa", label: "Mapa" },
  { mode: "globo", label: "Globo" },
];

const WORLD_HINTS: Record<WorldMapChoice, string> = {
  mapa: "Arraste para mover o mapa e use a roda do mouse ou dois dedos para aproximar",
  globo:
    "Arraste para girar o globo, use a roda do mouse ou dois dedos para aproximar e dê dois cliques para voltar ao início",
};

// Mapa plano ou globo, sobre o canto do mapa.
const WorldModeSwitch = ({
  mode,
  onChange,
}: {
  mode: WorldMapChoice;
  onChange: (mode: WorldMapChoice) => void;
}) => (
  <div
    role="group"
    aria-label="Forma do mapa"
    className="absolute top-2 left-2 z-10 flex rounded-[8px] border border-grey-200 bg-grey-100 p-0.5 text-xs"
  >
    {WORLD_MODES.map((item) => (
      <button
        key={item.mode}
        type="button"
        aria-pressed={mode === item.mode}
        onClick={() => onChange(item.mode)}
        className="rounded-[6px] px-2.5 py-1 text-grey-700 aria-pressed:bg-white aria-pressed:font-bold aria-pressed:text-grey-900 aria-pressed:shadow-sm"
      >
        {item.label}
      </button>
    ))}
  </div>
);

// A imagem baixada do "Mapa" leva o crédito do basemap ativo, como nos mapas
// municipais (PanelMapCardActions); o "Globo" não tem ladrilho a creditar.
const WorldCardMenu = ({
  title,
  getSource,
  basemap,
}: {
  title: string;
  getSource: ReturnType<typeof useCanvasChart>["getSource"];
  basemap: BasemapKind | null;
}) => {
  const menu = useContext(ProtoCardMenuContext);
  const imageSource =
    menu && basemap
      ? panelMapImageSource(menu.imageSource, basemap)
      : menu?.imageSource;

  return (
    <ProtoCardMenuContext.Provider
      value={menu && { ...menu, imageSource: imageSource ?? "" }}
    >
      <ProtoCardMenu title={title} chart={{ getSource }} />
    </ProtoCardMenuContext.Provider>
  );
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

  // O useMesh tipa a malha para os mapas de municípios; a mundial é GeoJSON
  // de países (polígonos com o ISO em `name`), o que o d3-geo pede.
  const { status, features } = useMesh(WORLD_MESH_URL);
  const { ref: mapRef, getSource } = useCanvasChart();
  const [fullscreen, setFullscreen] = useState(false);
  const [mode, setMode] = useState<WorldMapChoice>("mapa");

  // O mesmo basemap no card e na tela cheia, como nos mapas municipais.
  const [basemap, setBasemap] = useState<BasemapKind>(DEFAULT_BASEMAP);
  const items = useMemo(
    () => worldMapItems(data.geral.paises),
    [data.geral.paises],
  );
  const paint = useMemo(
    () => worldMapPaint(items, EXPORTACAO_MAP_CLASSES),
    [items],
  );
  const tooltipOf = (iso: string) =>
    worldMapTooltip(
      paint.itemOf(iso),
      (value) => formatDolares(value),
      EXPORTACAO_VALUE_LABELS.fob,
    );

  // `cooperative`: no card, Ctrl/⌘ + roda para não sequestrar a rolagem.
  const renderMap = (className: string, cooperative: boolean) =>
    status === "ready" ? (
      <div className={`relative ${className}`}>
        {mode === "mapa" ? (
          <WorldBasemapMap
            features={features}
            items={items}
            classes={EXPORTACAO_MAP_CLASSES}
            tooltipOf={tooltipOf}
            label={`Mapa-múndi: ${title}`}
            cooperative={cooperative}
            basemap={basemap}
            onBasemapChange={setBasemap}
            className="h-full w-full"
          />
        ) : (
          <WorldGlobeCanvas
            features={features as unknown as readonly WorldFeature[]}
            paint={paint}
            tooltipOf={tooltipOf}
            label={`Mapa-múndi: ${title}`}
            className="h-full w-full"
          />
        )}
        <WorldModeSwitch mode={mode} onChange={setMode} />
      </div>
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
          legend={
            <MapLegend buckets={LEGEND} title={EXPORTACAO_VALUE_LABELS.fob} />
          }
          hint={WORLD_HINTS[mode]}
          renderStage={(frame) => renderMap(frame, false)}
        />
      }
      actions={
        <>
          <ProtoFullscreenButton
            disabled={state === "loading" || state === "error"}
            onClick={() => setFullscreen(true)}
          />
          <ProtoCardInfo title={title} text={EXPORTACAO_INFO.mundo} />
          <WorldCardMenu
            title={title}
            getSource={getSource}
            basemap={mode === "mapa" ? basemap : null}
          />
        </>
      }
    >
      <div ref={mapRef}>{renderMap(MAP_BOX_CLASS, true)}</div>
      <MapLegend buckets={LEGEND} title={EXPORTACAO_VALUE_LABELS.fob} />
    </ProtoCard>
  );
};
