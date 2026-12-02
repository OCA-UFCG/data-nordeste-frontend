import {
  geoContains,
  geoDistance,
  geoEqualEarth,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from "d3-geo";
import type {
  Feature,
  FeatureCollection,
  MultiPolygon,
  Polygon,
} from "geojson";

// Malha mundial em GeoJSON: `properties.name` é o código ISO numérico ("076").
export type WorldFeature = Feature<Polygon | MultiPolygon, { name: string }>;

// "mapa": Equal Earth, que mantém a área dos países (a Groenlândia não fica do
// tamanho da África, como no plano lon/lat). "globo": ortográfica, a Terra vista
// de longe; o centro da tela é o ponto sem deformação, e arrastar gira o globo.
export type WorldMode = "mapa" | "globo";

// `lambda`/`phi`: rotação da projeção, em graus (o centro da tela fica em
// -lambda, -phi). `offsetY`: deslocamento vertical do mapa plano aproximado.
export type WorldView = {
  mode: WorldMode;
  lambda: number;
  phi: number;
  zoom: number;
  offsetY: number;
};

export type WorldSize = { width: number; height: number };

export type WorldPoint = [number, number];

export const WORLD_ZOOM_LIMITS = { min: 1, max: 8 } as const;

// Respiro entre o mapa e a borda da caixa, em px.
const PADDING = 8;

const DEGREES = 180 / Math.PI;

// Abertura do globo no Atlântico: o Nordeste, a Europa, a África e o leste
// das Américas, os destinos mais próximos, aparecem de cara.
const GLOBE_START = { lambda: 30, phi: -15 };

/**
 * Vista inicial de cada modo: o mapa plano inteiro, sem zoom; o globo
 * centrado no Atlântico.
 *
 * @example initialWorldView("globo") // { mode: "globo", lambda: 30, phi: -15, zoom: 1, offsetY: 0 }
 */
export const initialWorldView = (mode: WorldMode): WorldView => ({
  mode,
  lambda: mode === "globo" ? GLOBE_START.lambda : 0,
  phi: mode === "globo" ? GLOBE_START.phi : 0,
  zoom: 1,
  offsetY: 0,
});

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Longitude sempre em (-180, 180]: arrastar o mapa plano dá a volta no mundo.
const wrapDegrees = (value: number) =>
  ((((value + 180) % 360) + 360) % 360) - 180;

const asCollection = (
  features: readonly WorldFeature[],
): FeatureCollection<Polygon | MultiPolygon> => ({
  type: "FeatureCollection",
  features: [...features],
});

const globeProjection = (view: WorldView, size: WorldSize) =>
  geoOrthographic()
    .rotate([view.lambda, view.phi])
    .scale((Math.min(size.width, size.height) / 2 - PADDING) * view.zoom)
    .translate([size.width / 2, size.height / 2])
    .clipAngle(90)
    .precision(0.3);

// O plano sem zoom: os países (sem a Antártida, que a malha não tem) ocupam a
// caixa. A rotação só gira em longitude, que não muda a altura dos países.
type FlatFrame = { scale: number; baseY: number; top: number; bottom: number };

const computeFlatFrame = (
  size: WorldSize,
  features: readonly WorldFeature[],
): FlatFrame => {
  const land = asCollection(features);
  const base = geoEqualEarth().fitExtent(
    [
      [PADDING, PADDING],
      [size.width - PADDING, size.height - PADDING],
    ],
    land,
  );
  const [[, top], [, bottom]] = geoPath(base).bounds(land);

  return { scale: base.scale(), baseY: base.translate()[1], top, bottom };
};

// PERF: o enquadramento percorre todos os países; arrasto e zoom pedem a
// projeção várias vezes por evento. Só muda com a caixa ou a malha.
const flatFrameCache = new WeakMap<
  readonly WorldFeature[],
  { key: string; frame: FlatFrame }
>();

const flatFrame = (size: WorldSize, features: readonly WorldFeature[]) => {
  const key = `${size.width}x${size.height}`;
  const cached = flatFrameCache.get(features);

  if (cached?.key === key) return cached.frame;
  const frame = computeFlatFrame(size, features);

  flatFrameCache.set(features, { key, frame });

  return frame;
};

// Faixa do deslocamento vertical que mantém os países cobrindo a altura da
// caixa: com zoom, não se arrasta o mapa para fora (a faixa vazia do print).
const flatOffsetRange = (
  view: WorldView,
  size: WorldSize,
  features: readonly WorldFeature[],
) => {
  const { top, bottom } = flatFrame(size, features);
  const middle = size.height / 2;
  const max = PADDING - (middle + (top - middle) * view.zoom);
  const min = size.height - PADDING - (middle + (bottom - middle) * view.zoom);

  return min > max
    ? { min: (min + max) / 2, max: (min + max) / 2 }
    : { min, max };
};

const flatProjection = (
  view: WorldView,
  size: WorldSize,
  features: readonly WorldFeature[],
) => {
  const { scale, baseY } = flatFrame(size, features);
  const middle = size.height / 2;

  return geoEqualEarth()
    .rotate([view.lambda, 0])
    .scale(scale * view.zoom)
    .translate([
      size.width / 2,
      middle + (baseY - middle) * view.zoom + view.offsetY,
    ]);
};

/**
 * Projeção d3 da vista: desenha (geoPath) e responde onde cada ponto cai.
 *
 * @example worldProjection(initialWorldView("mapa"), { width: 800, height: 400 }, features)([-38.5, -3.7])
 */
export const worldProjection = (
  view: WorldView,
  size: WorldSize,
  features: readonly WorldFeature[],
): GeoProjection =>
  view.mode === "globo"
    ? globeProjection(view, size)
    : flatProjection(view, size, features);

const withOffset = (
  view: WorldView,
  offsetY: number,
  size: WorldSize,
  features: readonly WorldFeature[],
): WorldView => {
  const range = flatOffsetRange(view, size, features);

  return { ...view, offsetY: clamp(offsetY, range.min, range.max) };
};

/**
 * Arrasto de `dx`, `dy` px. No globo, gira nos dois eixos (os polos param no
 * topo). No plano, o horizontal gira a longitude e dá a volta no mundo; o
 * vertical desloca, sem tirar os países da caixa.
 *
 * @example dragWorldView(view, 40, 0, size, features)
 */
export const dragWorldView = (
  view: WorldView,
  dx: number,
  dy: number,
  size: WorldSize,
  features: readonly WorldFeature[],
): WorldView => {
  const scale = worldProjection(view, size, features).scale();
  const lambda = wrapDegrees(view.lambda + (dx / scale) * DEGREES);

  if (view.mode === "globo") {
    const phi = clamp(view.phi - (dy / scale) * DEGREES, -90, 90);

    return { ...view, lambda, phi };
  }

  return withOffset({ ...view, lambda }, view.offsetY + dy, size, features);
};

// Zoom do plano mantendo sob o cursor o mesmo lugar do mundo. A altura
// primeiro: no Equal Earth o y só depende da latitude, e a largura de um grau
// muda com ela; com a latitude certa sob o cursor, a longitude acerta de vez.
const keepUnderPointer = (
  before: WorldView,
  after: WorldView,
  point: WorldPoint,
  size: WorldSize,
  features: readonly WorldFeature[],
) => {
  const target = worldProjection(before, size, features).invert?.(point);
  const projected = target && worldProjection(after, size, features)(target);

  if (!target || !projected)
    return withOffset(after, after.offsetY, size, features);
  const aligned = withOffset(
    after,
    after.offsetY + point[1] - projected[1],
    size,
    features,
  );
  const landed = worldProjection(aligned, size, features).invert?.(point);

  if (!landed) return aligned;

  return {
    ...aligned,
    lambda: wrapDegrees(aligned.lambda + landed[0] - target[0]),
  };
};

/**
 * Zoom por `factor` (roda do mouse, pinça). O globo aproxima pelo centro; o
 * plano, pelo ponto sob o cursor.
 *
 * @example zoomWorldView(view, 1.2, [400, 200], size, features)
 */
export const zoomWorldView = (
  view: WorldView,
  factor: number,
  point: WorldPoint,
  size: WorldSize,
  features: readonly WorldFeature[],
): WorldView => {
  const zoom = clamp(
    view.zoom * factor,
    WORLD_ZOOM_LIMITS.min,
    WORLD_ZOOM_LIMITS.max,
  );
  const after = { ...view, zoom };

  if (view.mode === "globo") return after;

  return keepUnderPointer(view, after, point, size, features);
};

// O globo só responde pelo lado de frente: o ponto do outro lado da Terra
// (mais de 90° do centro) não está na tela.
const onVisibleSide = (view: WorldView, lonLat: WorldPoint) =>
  view.mode !== "globo" ||
  geoDistance(lonLat, [-view.lambda, -view.phi]) < Math.PI / 2;

/**
 * País sob o ponto da tela, ou null (oceano, fora do mapa, verso do globo).
 *
 * @example pickWorldFeature(view, size, features, [320, 180])?.properties.name // "156"
 */
export const pickWorldFeature = (
  view: WorldView,
  size: WorldSize,
  features: readonly WorldFeature[],
  point: WorldPoint,
): WorldFeature | null => {
  const projection = worldProjection(view, size, features);
  const lonLat = projection.invert?.(point);

  if (!lonLat || !onVisibleSide(view, lonLat)) return null;

  // Fora do contorno do plano, o invert devolve um lugar qualquer: só vale o
  // ponto que volta para onde o cursor está.
  const back = projection(lonLat);

  if (!back || Math.hypot(back[0] - point[0], back[1] - point[1]) > 1) {
    return null;
  }

  return features.find((feature) => geoContains(feature, lonLat)) ?? null;
};
