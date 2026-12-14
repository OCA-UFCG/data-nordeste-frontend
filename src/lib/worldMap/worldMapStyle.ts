import type { LayerSpecification, StyleSpecification } from "maplibre-gl";

import type { BasemapKind } from "@/lib/panelMap/basemaps";
import { basemapLayers, basemapSources } from "@/lib/panelMap/panelMapStyle";

// Os países da malha mundial (`mundo-50m.json`), com o ISO numérico em `name`.
export const WORLD_MAP_SOURCE = "world-countries";

export const WORLD_MAP_LAYER = {
  fill: "world-fill",
  outline: "world-outline",
  hover: "world-hover",
} as const;

// Semitransparente como o preenchimento dos mapas municipais: o basemap
// (litoral, relevo, imagem de satélite) continua legível sob as faixas.
const WORLD_FILL_OPACITY = 0.85;

// Fronteiras brancas e finas, como no ECharts que este mapa substituiu.
const WORLD_OUTLINE = { color: "#ffffff", width: 0.4 } as const;

// O mesmo contorno escuro do hover dos mapas municipais.
const WORLD_HOVER = { color: "#111827", width: 1.5 } as const;

const countryLayers = (): LayerSpecification[] => [
  {
    id: WORLD_MAP_LAYER.fill,
    type: "fill",
    source: WORLD_MAP_SOURCE,

    // Transparente até o setFillColor (o padrão do MapLibre é preto).
    paint: {
      "fill-color": "rgba(0, 0, 0, 0)",
      "fill-opacity": WORLD_FILL_OPACITY,
    },
  },
  {
    id: WORLD_MAP_LAYER.outline,
    type: "line",
    source: WORLD_MAP_SOURCE,
    paint: {
      "line-color": WORLD_OUTLINE.color,
      "line-width": WORLD_OUTLINE.width,
    },
  },
  {
    id: WORLD_MAP_LAYER.hover,
    type: "line",
    source: WORLD_MAP_SOURCE,
    paint: {
      "line-color": WORLD_HOVER.color,
      "line-width": [
        "case",
        ["boolean", ["feature-state", "hover"], false],
        WORLD_HOVER.width,
        0,
      ],
    },
  },
];

/**
 * Estilo inicial do mapa-múndi: os dois basemaps dos painéis (só `basemap`
 * visível) e os países por cima, ainda sem dados e sem cor. A malha e as
 * cores chegam depois, pelo motor (`worldMapEngine`).
 *
 * @example new maplibre.Map({ container, style: worldMapStyle("padrao") })
 */
export function worldMapStyle(basemap: BasemapKind): StyleSpecification {
  return {
    version: 8,
    sources: {
      ...basemapSources(),
      [WORLD_MAP_SOURCE]: {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        promoteId: "name",
      },
    },
    layers: [...basemapLayers(basemap), ...countryLayers()],
  };
}
