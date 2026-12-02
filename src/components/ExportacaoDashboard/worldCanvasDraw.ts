import { geoGraticule10, geoPath, type GeoProjection } from "d3-geo";
import { TEXT_COLOR } from "@/features/panels/chartBase";
import type {
  WorldFeature,
  WorldMode,
  WorldSize,
} from "@/features/panels/exportacao/worldProjection";

// O globo precisa do mar para ter forma; o plano fica como no Figma, só os
// países sobre o fundo branco.
const OCEAN_COLOR = "#eef2f6";
const GLOBE_OUTLINE = "#c5ced8";
const GRATICULE_COLOR = "rgba(41, 40, 41, 0.07)";
const BORDER_COLOR = "#ffffff";

const SPHERE = { type: "Sphere" } as const;

export type WorldDrawing = {
  projection: GeoProjection;
  features: readonly WorldFeature[];
  colorOf: (iso: string) => string;
  hoveredIso: string | null;
  mode: WorldMode;
  size: WorldSize;
  pixelRatio: number;
};

const drawGlobeBack = (
  ctx: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
) => {
  ctx.beginPath();
  path(SPHERE);
  ctx.fillStyle = OCEAN_COLOR;
  ctx.fill();
  ctx.beginPath();
  path(geoGraticule10());
  ctx.strokeStyle = GRATICULE_COLOR;
  ctx.lineWidth = 0.6;
  ctx.stroke();
};

const drawCountries = (
  ctx: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  drawing: WorldDrawing,
) => {
  ctx.strokeStyle = BORDER_COLOR;
  ctx.lineWidth = 0.5;
  for (const feature of drawing.features) {
    ctx.beginPath();
    path(feature);
    ctx.fillStyle = drawing.colorOf(feature.properties.name);
    ctx.fill();
    ctx.stroke();
  }
};

const drawHovered = (
  ctx: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  drawing: WorldDrawing,
) => {
  const hovered = drawing.features.find(
    (feature) => feature.properties.name === drawing.hoveredIso,
  );

  if (!hovered) return;
  ctx.beginPath();
  path(hovered);
  ctx.strokeStyle = TEXT_COLOR;
  ctx.lineWidth = 1.2;
  ctx.stroke();
};

const drawGlobeOutline = (
  ctx: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
) => {
  ctx.beginPath();
  path(SPHERE);
  ctx.strokeStyle = GLOBE_OUTLINE;
  ctx.lineWidth = 1;
  ctx.stroke();
};

/**
 * Desenha o mapa-múndi no canvas: no globo, mar, paralelos e contorno; os
 * países na cor da faixa; o país sob o cursor com borda escura.
 *
 * @example drawWorld(canvas.getContext("2d")!, { projection, features, colorOf, hoveredIso: null, mode: "mapa", size, pixelRatio: 2 })
 */
export const drawWorld = (
  ctx: CanvasRenderingContext2D,
  drawing: WorldDrawing,
) => {
  const { size, pixelRatio } = drawing;
  const path = geoPath(drawing.projection, ctx);

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, size.width, size.height);
  if (drawing.mode === "globo") drawGlobeBack(ctx, path);
  drawCountries(ctx, path, drawing);
  drawHovered(ctx, path, drawing);
  if (drawing.mode === "globo") drawGlobeOutline(ctx, path);
};
