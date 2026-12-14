import type { FeatureCollection, Geometry, Position } from "geojson";

import type { StateLabel } from "@/features/panelMap/stateLabels";

/**
 * Círculo pedido pelo painel: `value` dá o tamanho, `label` vai dentro. `at`
 * ([longitude, latitude]) põe o círculo num ponto dado, em vez do lugar do
 * código (Inova Cultura: o município de cada projeto vem com coordenadas).
 */
export type MapBubble = {
  value: number;
  label: string;
  at?: [number, number];
};

/** Círculo pronto para desenhar: centro em graus e raio em px de tela. */
export type PlacedBubble = {
  code: string;
  lng: number;
  lat: number;
  radius: number;
  label: string;
};

const BUBBLE_MIN_RADIUS = 7;
const BUBBLE_RANGE = 22;

/**
 * Raio do círculo em px. A área cresce com o valor (raio pela raiz), então
 * dobrar o valor não dobra o raio; o mínimo mantém o círculo de 1 visível.
 *
 * @example bubbleRadius(50, 50) // 29
 */
export const bubbleRadius = (value: number, max: number): number => {
  if (max <= 0 || value <= 0) return BUBBLE_MIN_RADIUS;

  return BUBBLE_MIN_RADIUS + Math.sqrt(value / max) * BUBBLE_RANGE;
};

type Ring = readonly Position[];

// Área com sinal (fórmula do laço) e centroide de um anel, em graus.
const ringCentroid = (ring: Ring) => {
  let area = 0;
  let x = 0;
  let y = 0;

  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[i + 1];
    const cross = x0 * y1 - x1 * y0;

    area += cross;
    x += (x0 + x1) * cross;
    y += (y0 + y1) * cross;
  }

  return { area: area / 2, x: x / (3 * area), y: y / (3 * area) };
};

const outerRings = (geometry: Geometry): Ring[] => {
  if (geometry.type === "Polygon") return [geometry.coordinates[0]];
  if (geometry.type === "MultiPolygon")
    return geometry.coordinates.map((polygon) => polygon[0]);

  return [];
};

/**
 * Centro do maior polígono da feição (municípios com ilhas: o continente).
 * shortcut: centroide geométrico, que pode cair fora de um município muito
 * côncavo; trocar por um "polo de inacessibilidade" se aparecer caso real.
 *
 * @example featureCenter({ type: "Polygon", coordinates: [[[0, 0], [2, 0], [2, 2], [0, 2], [0, 0]]] }) // [1, 1]
 */
export const featureCenter = (geometry: Geometry): [number, number] | null => {
  const largest = outerRings(geometry)
    .filter((ring) => ring.length >= 4)
    .map(ringCentroid)
    .filter((ring) => ring.area !== 0)
    .sort((a, b) => Math.abs(b.area) - Math.abs(a.area))[0];

  return largest ? [largest.x, largest.y] : null;
};

export type BubblePlaces = {
  states: readonly StateLabel[];
  features: FeatureCollection;
};

const placeOf = (
  code: string,
  places: BubblePlaces,
): [number, number] | null => {
  const state = places.states.find((label) => label.uf === code);
  if (state) return [state.lng, state.lat];

  const feature = places.features.features.find(
    (item) => String(item.properties?.code) === code,
  );

  return feature?.geometry ? featureCenter(feature.geometry) : null;
};

/**
 * Põe cada círculo no `at` dele ou no lugar do seu `code`: a sigla de UF vai no ponto da
 * sigla do estado (sempre dentro dele); o código IBGE, no centro do
 * município. Código sem lugar e valor zero ficam de fora. Os maiores vêm
 * primeiro, para os pequenos ficarem por cima ao desenhar na ordem.
 *
 * @example placeBubbles(new Map([["PE", { value: 2, label: "2" }]]), { states: stateLabelsFor("nordeste"), features })[0].lng // -37.6
 */
export function placeBubbles(
  items: ReadonlyMap<string, MapBubble>,
  places: BubblePlaces,
): PlacedBubble[] {
  const max = Math.max(0, ...[...items.values()].map((item) => item.value));

  return [...items]
    .filter(([, item]) => item.value > 0)
    .flatMap(([code, item]) => {
      const place = item.at ?? placeOf(code, places);

      return place
        ? [
            {
              code,
              lng: place[0],
              lat: place[1],
              radius: bubbleRadius(item.value, max),
              label: item.label,
            },
          ]
        : [];
    })
    .sort((a, b) => b.radius - a.radius);
}
