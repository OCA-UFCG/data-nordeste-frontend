import type { FeatureCollection, Point } from "geojson";
import type { GeoJSONSource, Map as MaplibreMap, Marker } from "maplibre-gl";

import type { PlacedBubble } from "@/features/panelMap/mapBubbles";

type MaplibreModule = typeof import("maplibre-gl");

/** Círculos do painel e a cor deles; `null` no motor apaga os círculos. */
export type BubbleLayer = { bubbles: readonly PlacedBubble[]; color: string };

/** Texto sobre a foto do mapa, em px da imagem (o número de cada círculo). */
export type BubbleMark = { x: number; y: number; text: string; size: number };

// O mesmo 13 px do LABEL_STYLE, em px CSS.
const LABEL_SIZE = 13;

const BUBBLE_SOURCE = "bubbles";
const BUBBLE_LAYER = "bubbles";

// WHY pointer-events none: o número fica sobre o círculo e não pode roubar o
// hover nem o clique das feições embaixo.
const LABEL_STYLE = `font-family: Inter, sans-serif; font-size: ${LABEL_SIZE}px; font-weight: 700; color: #ffffff; pointer-events: none`;

/**
 * Os círculos como pontos GeoJSON, com o raio em px na propriedade `radius`
 * (a camada lê o raio de cada ponto).
 *
 * @example bubbleFeatures([{ code: "PE", lng: -37.6, lat: -8.4, radius: 29, label: "4" }]).features[0].properties // { code: "PE", radius: 29 }
 */
export function bubbleFeatures(
  bubbles: readonly PlacedBubble[],
): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: bubbles.map((bubble) => ({
      type: "Feature",
      properties: { code: bubble.code, radius: bubble.radius },
      geometry: { type: "Point", coordinates: [bubble.lng, bubble.lat] },
    })),
  };
}

type ProjectLngLat = (lngLat: [number, number]) => { x: number; y: number };

/**
 * Posição do número de cada círculo na foto do mapa: o ponto na tela (px CSS)
 * vezes a escala da foto (px do canvas por px CSS, ex.: 2 em tela retina).
 *
 * @example bubbleMarks(bubbles, (lngLat) => map.project(lngLat), 2)[0] // { x: 412, y: 230, text: "4", size: 26 }
 */
export function bubbleMarks(
  bubbles: readonly PlacedBubble[],
  project: ProjectLngLat,
  scale: number,
): BubbleMark[] {
  return bubbles.map((bubble) => {
    const point = project([bubble.lng, bubble.lat]);

    return {
      x: point.x * scale,
      y: point.y * scale,
      text: bubble.label,
      size: LABEL_SIZE * scale,
    };
  });
}

function labelElement(text: string): HTMLElement {
  const element = document.createElement("span");

  element.textContent = text;
  element.style.cssText = LABEL_STYLE;

  return element;
}

function removeCircles(map: MaplibreMap): void {
  if (map.getLayer(BUBBLE_LAYER)) map.removeLayer(BUBBLE_LAYER);
  if (map.getSource(BUBBLE_SOURCE)) map.removeSource(BUBBLE_SOURCE);
}

// Por cima de todas as camadas: o círculo marca o lugar, o estado fica embaixo.
function showCircles(map: MaplibreMap, layer: BubbleLayer): void {
  const data = bubbleFeatures(layer.bubbles);
  const source = map.getSource<GeoJSONSource>(BUBBLE_SOURCE);

  if (source) source.setData(data);
  else map.addSource(BUBBLE_SOURCE, { type: "geojson", data });
  if (map.getLayer(BUBBLE_LAYER)) map.removeLayer(BUBBLE_LAYER);
  map.addLayer({
    id: BUBBLE_LAYER,
    type: "circle",
    source: BUBBLE_SOURCE,
    paint: {
      "circle-radius": ["get", "radius"],
      "circle-color": layer.color,
      "circle-opacity": 0.88,
      "circle-stroke-color": "#ffffff",
      "circle-stroke-width": 1.5,
    },
  });
}

// Px do canvas por px CSS: a foto do "Baixar imagem" sai na escala do canvas.
const canvasScale = (map: MaplibreMap): number =>
  map.getCanvas().width / Math.max(1, map.getContainer().clientWidth);

/**
 * Círculos do painel: o círculo é camada do mapa (entra na foto baixada) e o
 * número é marcador DOM, como as siglas (o estilo não tem fontes). `marks`
 * devolve os números na escala da foto, para o cartaz escrevê-los por cima.
 *
 * @example const layer = bubbleLayer(maplibre, map); layer.set({ bubbles, color: "#993F35" }); layer.marks();
 */
export function bubbleLayer(maplibre: MaplibreModule, map: MaplibreMap) {
  let markers: Marker[] = [];
  let current: readonly PlacedBubble[] = [];

  // WARNING: a limpeza do React (setBubbles(null)) roda depois do `map.remove()`
  // ao fechar a tela cheia ou sair da página; o MapLibre 4.7 apaga o estilo no
  // remove e `getLayer` lança. Mapa removido: set e marks não fazem nada.
  let removed = false;

  map.once("remove", () => {
    removed = true;
    markers = [];
    current = [];
  });

  const clearLabels = () => {
    markers.forEach((marker) => marker.remove());
    markers = [];
  };

  const set = (layer: BubbleLayer | null) => {
    if (removed) return;
    clearLabels();
    current = layer?.bubbles ?? [];
    if (!layer || current.length === 0) return removeCircles(map);
    showCircles(map, layer);
    markers = current.map((bubble) =>
      new maplibre.Marker({ element: labelElement(bubble.label) })
        .setLngLat([bubble.lng, bubble.lat])
        .addTo(map),
    );
  };

  const marks = () =>
    removed
      ? []
      : bubbleMarks(current, (lngLat) => map.project(lngLat), canvasScale(map));

  return { set, marks, clear: clearLabels };
}
