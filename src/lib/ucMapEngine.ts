import "maplibre-gl/dist/maplibre-gl.css";
import type {
  LayerSpecification,
  Map as MaplibreMap,
  MapOptions,
  RasterSourceSpecification,
  StyleSpecification,
} from "maplibre-gl";

import type { UcBounds } from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import { type BasemapKind, basemapLayerId } from "@/lib/panelMap/basemaps";
import {
  addPanelMapControls,
  LOCKED_GESTURES,
  PANEL_MAP_LOCALE,
} from "@/lib/panelMap/panelMapOptions";
import { showBasemap } from "@/lib/panelMap/panelMapPaint";
import { basemapLayers, basemapSources } from "@/lib/panelMap/panelMapStyle";

// Verde pedido na revisão dos painéis (12/2026), claro para os limites
// municipais aparecerem por cima. O contorno é o verde do Figma.
export const UC_FILL_COLOR = "#9db360";
const UC_OUTLINE_COLOR = "#596e1d";

// Cinza escuro da regra "municipios" do `ucs_2026.qgz`.
export const UC_MUNICIPIOS_COLOR = "#666666";

// Semitransparente como nos mapas municipais: o basemap segue legível.
const UC_FILL_OPACITY = 0.75;

// A menor UC tem ~33 m de lado: sem teto, o enquadramento passaria do último
// nível com imagem de satélite em boa parte do Nordeste.
const FIT_OPTIONS = { padding: 32, maxZoom: 16 } as const;

export type UcMapOptions = {
  bounds: UcBounds;
  basemap: BasemapKind;

  // GeoJSONs da rota de geodados: a UC e as divisas municipais (linhas).
  ucUrl: string;
  divisasUrl: string;

  // Gestos cooperativos (Ctrl/⌘ + roda, dois dedos): no card, sim; na tela
  // cheia, não. Os mesmos dos mapas municipais.
  cooperative: boolean;
  onReady: (engine: UcMapEngine) => void;

  // O import do MapLibre ou o `new Map` falhou (ex.: navegador sem WebGL), ou
  // o contorno da UC não chegou: sem ele, o mapa não mostra o que promete.
  onError: (error: unknown) => void;
};

/** O mapa da UC visto pelo componente: só este módulo conhece o MapLibre. */
export type UcMapEngine = { setBasemap: (kind: BasemapKind) => void };

const ucLayers = (): LayerSpecification[] => [
  {
    id: "uc-fill",
    type: "fill",
    source: "uc",
    paint: { "fill-color": UC_FILL_COLOR, "fill-opacity": UC_FILL_OPACITY },
  },
  {
    id: "divisas",
    type: "line",
    source: "divisas",
    paint: { "line-color": UC_MUNICIPIOS_COLOR, "line-width": 1 },
  },
  {
    id: "uc-outline",
    type: "line",
    source: "uc",
    paint: { "line-color": UC_OUTLINE_COLOR, "line-width": 1.5 },
  },
];

// Último nível do satélite com imagem em todo o Nordeste. Dali em diante o
// MapLibre a amplia; sem isto, um clique no "+" numa UC pequena mostrava o
// aviso cinza "Map data not yet available" da Esri.
const SATELITE_MAX_ZOOM = 17;

const ucBasemapSources = (): StyleSpecification["sources"] => {
  const sources = basemapSources();
  const satelite = basemapLayerId("satelite");

  return {
    ...sources,
    [satelite]: {
      ...(sources[satelite] as RasterSourceSpecification),
      maxzoom: SATELITE_MAX_ZOOM,
    },
  };
};

const ucMapStyle = ({
  ucUrl,
  divisasUrl,
  basemap,
}: UcMapOptions): StyleSpecification => ({
  version: 8,
  sources: {
    ...ucBasemapSources(),
    uc: { type: "geojson", data: ucUrl },
    divisas: { type: "geojson", data: divisasUrl },
  },
  layers: [...basemapLayers(basemap), ...ucLayers()],
});

const ucMapOptions = (
  container: HTMLElement,
  options: UcMapOptions,
): MapOptions => ({
  container,
  style: ucMapStyle(options),
  bounds: options.bounds,
  fitBoundsOptions: FIT_OPTIONS,

  // IMPORTANT: sem isto o toDataURL do "Baixar imagem" sai em branco.
  preserveDrawingBuffer: true,
  attributionControl: { compact: true },
  cooperativeGestures: options.cooperative,
  locale: PANEL_MAP_LOCALE,
  ...LOCKED_GESTURES,
});

const logFailure = (event: string, error: unknown) =>
  console.error(
    JSON.stringify({
      event,
      message: error instanceof Error ? error.message : String(error),
    }),
  );

/**
 * Cria o mapa da UC no `container`, enquadrado nela, com os basemaps, os
 * controles e os gestos dos mapas municipais. O MapLibre é importado aqui
 * dentro, só no navegador. Devolve a função que desmonta o mapa, mesmo antes
 * do `onReady`.
 *
 * @example useEffect(() => createUcMapEngine(div, { ucUrl, divisasUrl, bounds, basemap: "padrao", cooperative: true, onReady: setEngine, onError: showNotice }), [])
 */
export function createUcMapEngine(
  container: HTMLElement,
  options: UcMapOptions,
): () => void {
  let map: MaplibreMap | null = null;
  let destroyed = false;
  const destroy = () => {
    if (!destroyed) map?.remove();
    destroyed = true;
  };

  // O aviso toma o lugar do mapa: desmontá-lo aqui libera o contexto WebGL.
  const fail = (error: unknown) => {
    logFailure("uc_map_engine_failed", error);
    if (destroyed) return;
    destroy();
    options.onError(error);
  };

  import("maplibre-gl")
    .then((maplibre) => {
      if (destroyed) return;
      const created = new maplibre.Map(ucMapOptions(container, options));

      map = created;
      addPanelMapControls(created, maplibre);

      // WARNING: só a fonte da UC derruba o mapa; um ladrilho do basemap que
      // falha também dispara `error`. Sem as divisas, o mapa ainda serve.
      created.on("error", (event) => {
        const { sourceId } = event as { sourceId?: string };

        if (sourceId === "uc") fail(event.error);
        if (sourceId === "divisas") {
          logFailure("uc_map_borders_failed", event.error);
        }
      });

      // WHY style.load e não load: o `load` espera os ladrilhos do basemap.
      created.once("style.load", () => {
        if (destroyed) return;
        options.onReady({ setBasemap: (kind) => showBasemap(created, kind) });
      });
    })
    .catch(fail);

  return destroy;
}
