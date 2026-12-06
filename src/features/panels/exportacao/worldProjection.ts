import {
  geoContains,
  geoDistance,
  geoOrthographic,
  type GeoProjection,
} from "d3-geo";
import type { Feature, MultiPolygon, Polygon } from "geojson";

// Malha mundial em GeoJSON: `properties.name` é o código ISO numérico ("076").
export type WorldFeature = Feature<Polygon | MultiPolygon, { name: string }>;

// O globo é a projeção ortográfica, a Terra vista de longe: o centro da tela
// é o ponto sem deformação, e arrastar gira o globo. O mapa plano do card é
// o do ECharts (worldMapEchartsOption.ts), não passa por aqui.
// `lambda`/`phi`: rotação da projeção, em graus (o centro da tela fica em
// -lambda, -phi).
export type WorldView = {
  lambda: number;
  phi: number;
  zoom: number;
};

export type WorldSize = { width: number; height: number };

export type WorldPoint = [number, number];

export const WORLD_ZOOM_LIMITS = { min: 1, max: 8 } as const;

// Respiro entre o globo e a borda da caixa, em px.
const PADDING = 8;

const DEGREES = 180 / Math.PI;

// Abertura do globo no Atlântico: o Nordeste, a Europa, a África e o leste
// das Américas, os destinos mais próximos, aparecem de cara.
const GLOBE_START = { lambda: 30, phi: -15 };

/**
 * Vista inicial do globo: centrado no Atlântico, sem zoom.
 *
 * @example initialWorldView() // { lambda: 30, phi: -15, zoom: 1 }
 */
export const initialWorldView = (): WorldView => ({ ...GLOBE_START, zoom: 1 });

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Longitude sempre em (-180, 180]: girar o globo dá a volta no mundo.
const wrapDegrees = (value: number) =>
  ((((value + 180) % 360) + 360) % 360) - 180;

/**
 * Projeção d3 da vista: desenha (geoPath) e responde onde cada ponto cai.
 *
 * @example worldProjection(initialWorldView(), { width: 800, height: 400 })([-38.5, -3.7])
 */
export const worldProjection = (
  view: WorldView,
  size: WorldSize,
): GeoProjection =>
  geoOrthographic()
    .rotate([view.lambda, view.phi])
    .scale((Math.min(size.width, size.height) / 2 - PADDING) * view.zoom)
    .translate([size.width / 2, size.height / 2])
    .clipAngle(90)
    .precision(0.3);

/**
 * Arrasto de `dx`, `dy` px: gira o globo nos dois eixos; os polos param no
 * topo e na base.
 *
 * @example dragWorldView(view, 40, 0, size)
 */
export const dragWorldView = (
  view: WorldView,
  dx: number,
  dy: number,
  size: WorldSize,
): WorldView => {
  const scale = worldProjection(view, size).scale();

  return {
    ...view,
    lambda: wrapDegrees(view.lambda + (dx / scale) * DEGREES),
    phi: clamp(view.phi - (dy / scale) * DEGREES, -90, 90),
  };
};

/**
 * Zoom por `factor` (roda do mouse, pinça), pelo centro do globo.
 *
 * @example zoomWorldView(view, 1.2)
 */
export const zoomWorldView = (view: WorldView, factor: number): WorldView => ({
  ...view,
  zoom: clamp(view.zoom * factor, WORLD_ZOOM_LIMITS.min, WORLD_ZOOM_LIMITS.max),
});

// O globo só responde pelo lado de frente: o ponto do outro lado da Terra
// (mais de 90° do centro) não está na tela.
const onVisibleSide = (view: WorldView, lonLat: WorldPoint) =>
  geoDistance(lonLat, [-view.lambda, -view.phi]) < Math.PI / 2;

/**
 * País sob o ponto da tela, ou null (oceano, fora do globo, verso do globo).
 *
 * @example pickWorldFeature(view, size, features, [320, 180])?.properties.name // "156"
 */
export const pickWorldFeature = (
  view: WorldView,
  size: WorldSize,
  features: readonly WorldFeature[],
  point: WorldPoint,
): WorldFeature | null => {
  const projection = worldProjection(view, size);
  const lonLat = projection.invert?.(point);

  if (!lonLat || !onVisibleSide(view, lonLat)) return null;

  // Fora do disco do globo, o invert devolve um lugar qualquer: só vale o
  // ponto que volta para onde o cursor está.
  const back = projection(lonLat);

  if (!back || Math.hypot(back[0] - point[0], back[1] - point[1]) > 1) {
    return null;
  }

  return features.find((feature) => geoContains(feature, lonLat)) ?? null;
};
