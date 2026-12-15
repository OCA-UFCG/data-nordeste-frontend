import "maplibre-gl/dist/maplibre-gl.css";
import type { FeatureCollection } from "geojson";
import type {
  ExpressionSpecification,
  GeoJSONSource,
  LngLatBoundsLike,
  Map as MaplibreMap,
  MapLayerMouseEvent,
  MapOptions,
} from "maplibre-gl";

import type { BasemapKind } from "@/lib/panelMap/basemaps";
import {
  addPanelMapControls,
  LOCKED_GESTURES,
  PANEL_MAP_LOCALE,
} from "@/lib/panelMap/panelMapOptions";
import { showBasemap } from "@/lib/panelMap/panelMapPaint";
import {
  WORLD_MAP_LAYER,
  WORLD_MAP_SOURCE,
  worldMapStyle,
} from "@/lib/worldMap/worldMapStyle";

type MaplibreModule = typeof import("maplibre-gl");

// O mundo inteiro, sem a Antártida (fora da malha) e sem o Ártico, que na
// Mercator ocuparia metade da altura do card.
const WORLD_BOUNDS: LngLatBoundsLike = [
  [-170, -56],
  [180, 78],
];

/** País sob o ponteiro: o código ISO da malha e a posição no quadro. */
export type WorldMapHover = { iso: string; x: number; y: number };

/**
 * O mapa-múndi da Exportação visto pelo componente. Só este módulo (e
 * `src/lib/worldMap/`) conhece o MapLibre.
 */
export interface WorldMapEngine {
  setBasemap(kind: BasemapKind): void;
  setCountries(countries: FeatureCollection): void;
  setFillColor(color: ExpressionSpecification | string): void;

  // Um callback por vez: registrar de novo substitui o anterior.
  onHover(callback: (hover: WorldMapHover | null) => void): void;
  destroy(): void;
}

export type WorldMapEngineOptions = {
  basemap: BasemapKind;

  // Gestos cooperativos (Ctrl/⌘ + roda, dois dedos): no card, sim; na tela
  // cheia, não. Os mesmos dos mapas municipais.
  cooperative: boolean;
  onReady: (engine: WorldMapEngine) => void;

  // O import do MapLibre ou o `new Map` falhou (ex.: navegador sem WebGL).
  onError: (error: unknown) => void;
};

function worldMapOptions(
  container: HTMLElement,
  { basemap, cooperative }: WorldMapEngineOptions,
): MapOptions {
  return {
    container,
    style: worldMapStyle(basemap),
    bounds: WORLD_BOUNDS,

    // Um mundo só: com cópias, o país repetido ao lado confundiria o hover.
    renderWorldCopies: false,

    // IMPORTANT: sem isto o toDataURL do "Baixar imagem" sai em branco.
    preserveDrawingBuffer: true,
    attributionControl: { compact: true },
    cooperativeGestures: cooperative,
    locale: PANEL_MAP_LOCALE,
    ...LOCKED_GESTURES,
  };
}

// Um contorno de hover por vez, por feature-state no código ISO.
class CountryHoverTracker {
  private hovered: string | null = null;
  listener: ((hover: WorldMapHover | null) => void) | null = null;

  constructor(private readonly map: MaplibreMap) {}

  readonly hover = (event: MapLayerMouseEvent) => {
    const iso = event.features?.[0]?.properties?.name;

    if (typeof iso !== "string") return this.clear();
    this.highlight(iso);
    this.listener?.({ iso, x: event.point.x, y: event.point.y });
  };

  readonly clear = () => {
    this.highlight(null);
    this.listener?.(null);
  };

  private highlight(iso: string | null) {
    const { map, hovered } = this;

    if (hovered && hovered !== iso) this.setHover(hovered, false);
    if (iso) this.setHover(iso, true);
    map.getCanvas().style.cursor = iso ? "pointer" : "";
    this.hovered = iso;
  }

  private setHover(id: string, hover: boolean) {
    this.map.setFeatureState({ source: WORLD_MAP_SOURCE, id }, { hover });
  }
}

function engineFor(map: MaplibreMap, destroy: () => void): WorldMapEngine {
  const tracker = new CountryHoverTracker(map);

  map.on("mousemove", WORLD_MAP_LAYER.fill, tracker.hover);
  map.on("mouseleave", WORLD_MAP_LAYER.fill, tracker.clear);

  return {
    setBasemap: (kind) => showBasemap(map, kind),
    setCountries: (countries) =>
      map.getSource<GeoJSONSource>(WORLD_MAP_SOURCE)?.setData(countries),
    setFillColor: (color) =>
      map.setPaintProperty(WORLD_MAP_LAYER.fill, "fill-color", color),
    onHover: (callback) => {
      tracker.listener = callback;
    },
    destroy,
  };
}

// O import do MapLibre é assíncrono: o efeito do React pode desmontar antes.
type WorldMapMount = { map: MaplibreMap | null; destroyed: boolean };

function mountWorldMap(
  maplibre: MaplibreModule,
  container: HTMLElement,
  options: WorldMapEngineOptions,
  mount: WorldMapMount,
  destroy: () => void,
): void {
  if (mount.destroyed) return;
  const map = new maplibre.Map(worldMapOptions(container, options));

  addPanelMapControls(map, maplibre);
  mount.map = map;

  // WHY style.load e não load: o `load` espera os ladrilhos do basemap.
  map.once("style.load", () => {
    if (!mount.destroyed) options.onReady(engineFor(map, destroy));
  });
}

function reportWorldMapFailure(
  error: unknown,
  options: WorldMapEngineOptions,
  mount: WorldMapMount,
): void {
  console.error(
    JSON.stringify({
      event: "world_map_engine_failed",
      message: error instanceof Error ? error.message : String(error),
    }),
  );
  if (!mount.destroyed) options.onError(error);
}

/**
 * Cria o mapa-múndi no `container`, com os basemaps, os controles e os gestos
 * dos mapas municipais, e chama `onReady` quando o estilo carregou. O
 * MapLibre é importado aqui dentro, só no navegador. Devolve a função que
 * desmonta o mapa, mesmo antes do `onReady`.
 *
 * @example useEffect(() => createWorldMapEngine(div, { basemap: "padrao", cooperative: true, onReady: setEngine, onError: showNotice }), [])
 */
export function createWorldMapEngine(
  container: HTMLElement,
  options: WorldMapEngineOptions,
): () => void {
  const mount: WorldMapMount = { map: null, destroyed: false };
  const destroy = () => {
    if (!mount.destroyed) mount.map?.remove();
    mount.destroyed = true;
  };

  import("maplibre-gl")
    .then((maplibre) =>
      mountWorldMap(maplibre, container, options, mount, destroy),
    )
    .catch((error) => reportWorldMapFailure(error, options, mount));

  return destroy;
}
