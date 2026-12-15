import "maplibre-gl/dist/maplibre-gl.css";
import type { FilterSpecification, Map as MaplibreMap } from "maplibre-gl";

import type { MapFeatureProps } from "@/features/panelMap/geodataTypes";
import type {
  AreaStates,
  Bounds,
  FitSources,
} from "@/features/panelMap/mapLayers";
import type { StateLabel } from "@/features/panelMap/stateLabels";
import { type ChartImageSource, canvasImageSource } from "@/lib/chartImage";
import type { BasemapKind } from "@/lib/panelMap/basemaps";
import { type AridezOverlay, showAridez } from "@/lib/panelMap/panelMapAridez";
import {
  type BubbleLayer,
  type BubbleMark,
  bubbleLayer,
} from "@/lib/panelMap/panelMapBubbles";
import {
  type PanelMapHover,
  type PanelMapHoverLevel,
  trackHover,
} from "@/lib/panelMap/panelMapHover";
import {
  type PanelMapMoveEnd,
  trackMapClicks,
  trackMoves,
} from "@/lib/panelMap/panelMapInteraction";
import {
  applyClassHighlight,
  applyFlatPaint,
  applySelection,
  applyStateMunicipalLines,
  applyVeil,
  type IndicatorPaint,
  paintIndicator,
  setAreaStatesData,
  setSourceData,
  showBasemap,
  type VeilFilters,
} from "@/lib/panelMap/panelMapPaint";
import { stateLabelMarkers } from "@/lib/panelMap/panelMapStateLabels";
import {
  addPanelMapControls,
  panelMapOptions,
} from "@/lib/panelMap/panelMapOptions";

export { BASEMAPS, type BasemapKind } from "@/lib/panelMap/basemaps";
export type { AridezOverlay } from "@/lib/panelMap/panelMapAridez";
export type { BubbleLayer, BubbleMark } from "@/lib/panelMap/panelMapBubbles";
export type {
  PanelMapHover,
  PanelMapHoverLevel,
} from "@/lib/panelMap/panelMapHover";
export type { PanelMapMoveEnd } from "@/lib/panelMap/panelMapInteraction";
export type { IndicatorPaint, VeilFilters } from "@/lib/panelMap/panelMapPaint";

type MaplibreModule = typeof import("maplibre-gl");

/**
 * O mapa dos painéis visto pelos componentes. Só este módulo (e
 * `src/lib/panelMap/`) conhece o MapLibre. Os `on*` guardam um callback cada:
 * registrar de novo substitui o anterior.
 */
export interface PanelMapEngine {
  setBasemap(kind: BasemapKind): void;
  setSources(sources: FitSources): void;

  // Estados partidos pela área de interesse: o hover por estado e o contorno
  // da seleção usam só a parte de dentro; o véu do estado escolhido, a de fora.
  setAreaStates(states: AreaStates): void;
  setIndicatorPaint(paint: IndicatorPaint): void;
  setVeil(veil: VeilFilters): void;
  setSelection(filter: FilterSpecification | null): void;

  // Limites dos municípios do estado escolhido em qualquer zoom; null esconde.
  setStateMunicipalLines(filter: FilterSpecification | null): void;

  // Destaque da legenda: o filtro casa as feições da classe; as demais da
  // área ficam cinza sólido (CLASS_MUTED_COLOR). Null desliga.
  setClassHighlight(filter: FilterSpecification | null): void;
  setAridez(overlay: AridezOverlay | null): void;

  // Siglas dos estados (só no chapado): troca as anteriores; [] apaga todas.
  setStateLabels(labels: readonly StateLabel[]): void;

  // Círculos do painel (Inova Cultura); null apaga. Opcionais: os dublês de
  // motor dos outros painéis não precisam deles.
  setBubbles?(layer: BubbleLayer | null): void;

  // Números dos círculos em px da foto do `toImageSource`, para o cartaz.
  bubbleMarks?(): readonly BubbleMark[];
  fitTo(bbox: Bounds): void;
  onMoveEnd(callback: (move: PanelMapMoveEnd) => void): void;
  onHover(callback: (hover: PanelMapHover | null) => void): void;

  // O que o hover nomeia: a feição do indicador ou o estado do município sob o
  // ponteiro (`hoverLevelFor`). Trocar apaga o hover atual.
  setHoverLevel(level: PanelMapHoverLevel): void;

  // Todo clique no mapa: a feição sob o cursor, ou null fora das feições.
  onMapClick(callback: (props: MapFeatureProps | null) => void): void;
  toImageSource(): ChartImageSource;
  destroy(): void;
}

export type PanelMapEngineOptions = {
  basemap: BasemapKind;

  // Feições do indicador são municípios (PIB, Demografia) ou estados (IDH).
  municipal: boolean;

  // Gestos cooperativos (Ctrl/⌘ + roda, dois dedos): no card, sim; na tela
  // cheia, não. O moveend do gesto liberado continua trazendo `originalEvent`
  // (o handler manager do MapLibre o repassa), então segue virando filtro.
  cooperative: boolean;

  // WHY opt-in: os painéis atuais seguem com basemap e opacidade 0.85; só o
  // Cisternas pede o estilo chapado do Figma ("Novos painéis"). Default false.
  flat?: boolean;

  // +/−/bússola e escala no mapa. Default true; false não adiciona nenhum
  // controle (o card chapado do Cisternas, por exemplo, fica limpo).
  controls?: boolean;
  onReady: (engine: PanelMapEngine) => void;

  // O import do MapLibre ou o `new Map` falhou (ex.: navegador sem WebGL); o
  // mapa nunca fica pronto. Falha de ladrilho não chega aqui.
  onError: (error: unknown) => void;
};

function createMap(
  maplibre: MaplibreModule,
  container: HTMLElement,
  options: PanelMapEngineOptions,
): MaplibreMap {
  const map = new maplibre.Map(panelMapOptions(container, options));

  // WHY o `?? true` e não o default do destructuring: `controls` chega pelo
  // objeto das opções, que os painéis atuais não enviam.
  if (options.controls ?? true) addPanelMapControls(map, maplibre);

  return map;
}

type PanelMapPaintControls = Pick<
  PanelMapEngine,
  | "setBasemap"
  | "setSources"
  | "setAreaStates"
  | "setIndicatorPaint"
  | "setVeil"
  | "setSelection"
  | "setStateMunicipalLines"
  | "setClassHighlight"
  | "setAridez"
>;

// WHY no-op no chapado: as camadas de basemap não existem no estilo, e o
// MapLibre lança erro ao trocar a visibilidade de uma camada desconhecida.
function basemapSwitch(map: MaplibreMap, flat: boolean) {
  return (kind: BasemapKind) => {
    if (!flat) showBasemap(map, kind);
  };
}

function indicatorPainter(map: MaplibreMap, flat: boolean) {
  return (paint: IndicatorPaint) => {
    paintIndicator(map, paint);
    if (flat) applyFlatPaint(map);
  };
}

function paintControls(map: MaplibreMap, flat: boolean): PanelMapPaintControls {
  return {
    setBasemap: basemapSwitch(map, flat),
    setSources: (sources) => setSourceData(map, sources),
    setAreaStates: (states) => setAreaStatesData(map, states),
    setIndicatorPaint: indicatorPainter(map, flat),
    setVeil: (veil) => applyVeil(map, veil),
    setSelection: (filter) => applySelection(map, filter),
    setStateMunicipalLines: (filter) => applyStateMunicipalLines(map, filter),
    setClassHighlight: (filter) => applyClassHighlight(map, filter),
    setAridez: (overlay) => showAridez(map, overlay),
  };
}

function engineFor(
  maplibre: MaplibreModule,
  map: MaplibreMap,
  options: PanelMapEngineOptions,
  destroy: () => void,
): PanelMapEngine {
  const moves = trackMoves(map, options.municipal);
  const hover = trackHover(map);
  const labels = stateLabelMarkers(maplibre, map);
  const bubbles = bubbleLayer(maplibre, map);

  return {
    ...paintControls(map, options.flat ?? false),
    setStateLabels: labels.set,
    setBubbles: bubbles.set,
    bubbleMarks: bubbles.marks,
    fitTo: moves.fitTo,
    onMoveEnd: moves.onMoveEnd,
    onHover: hover.onHover,
    setHoverLevel: hover.setHoverLevel,
    onMapClick: trackMapClicks(map).onMapClick,
    toImageSource: () => canvasImageSource(map.getCanvas()),
    destroy: () => {
      labels.clear();
      bubbles.clear();
      destroy();
    },
  };
}

// O import do MapLibre é assíncrono: o efeito do React pode desmontar antes.
type EngineMount = { map: MaplibreMap | null; destroyed: boolean };

function reportEngineFailure(
  error: unknown,
  options: PanelMapEngineOptions,
  mount: EngineMount,
): void {
  console.error(
    JSON.stringify({
      event: "panel_map_engine_failed",
      message: error instanceof Error ? error.message : String(error),
    }),
  );
  if (!mount.destroyed) options.onError(error);
}

function mountMap(
  maplibre: MaplibreModule,
  container: HTMLElement,
  options: PanelMapEngineOptions,
  mount: EngineMount,
  destroy: () => void,
): void {
  if (mount.destroyed) return;
  const map = createMap(maplibre, container, options);

  mount.map = map;

  // WHY style.load e não load: o `load` espera todos os ladrilhos do basemap
  // (segundos de atraso); os métodos do motor só precisam do estilo e das
  // camadas. O estilo é um objeto inline, mas o MapLibre o carrega num frame
  // seguinte, então o evento nunca dispara antes deste `once`.
  map.once("style.load", () => {
    if (!mount.destroyed) {
      options.onReady(engineFor(maplibre, map, options, destroy));
    }
  });
}

/**
 * Cria o mapa no `container` e chama `onReady` quando o estilo carregou (as
 * camadas existem). O MapLibre é importado aqui dentro, só no navegador — o
 * módulo pode ser importado na renderização do servidor. Devolve a função que
 * desmonta o mapa, mesmo antes do `onReady` (efeito do React desmontado cedo).
 * Se o MapLibre não carrega ou não cria o mapa, chama `onError` no lugar.
 *
 * @example useEffect(() => createPanelMapEngine(div, { basemap: "padrao", municipal: true, cooperative: true, onReady: setEngine, onError: showNotice }), [])
 */
export function createPanelMapEngine(
  container: HTMLElement,
  options: PanelMapEngineOptions,
): () => void {
  const mount: EngineMount = { map: null, destroyed: false };
  const destroy = () => {
    if (!mount.destroyed) mount.map?.remove();
    mount.destroyed = true;
  };

  import("maplibre-gl")
    .then((maplibre) => mountMap(maplibre, container, options, mount, destroy))
    .catch((error) => reportEngineFailure(error, options, mount));

  return destroy;
}
