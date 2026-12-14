import type {
  ExpressionSpecification,
  FilterSpecification,
  GeoJSONSourceSpecification,
  LayerSpecification,
  LineLayerSpecification,
  RasterSourceSpecification,
  StyleSpecification,
} from "maplibre-gl";
import type { FeatureCollection } from "geojson";

import {
  BASEMAP_KINDS,
  BASEMAPS,
  basemapLayerId,
  type BasemapKind,
} from "@/lib/panelMap/basemaps";
import {
  CLASS_MUTED_COLOR,
  VEIL_COLOR,
  VEIL_OPACITY,
} from "@/features/panelMap/mapLayers";
import { MUNICIPAL_LINES_ZOOM } from "@/features/panelMap/mapRecorte";

// `states` é o `estados.geojson` inteiro (contorno estadual, véu); `areaStates`
// é o `estados_<area>.geojson`, só a parte de cada estado dentro da área de
// interesse (hover e contorno da seleção de estado); `areaStatesOutside` é o
// `estados_fora_<area>.geojson`, a parte de fora (véu do estado escolhido).
export const PANEL_MAP_SOURCE = {
  features: "features",
  states: "states",
  areaStates: "area-states",
  areaStatesOutside: "area-states-outside",
  areas: "areas",
  aridez: "aridez",
} as const;

// A ordem do array em panelMapStyle é a ordem de desenho (de baixo para cima).
// A aridez entra sob demanda logo abaixo de indicatorFill (ver panelMapAridez).
export const PANEL_MAP_LAYER = {
  aridez: "aridez",
  flatOcean: "flat-ocean",
  flatStates: "flat-states",
  indicatorFill: "indicator-fill",
  classMuted: "class-muted",
  veilStates: "veil-states",
  veilOutsideArea: "veil-outside-area",
  veilFeatures: "veil-features",
  featureOutline: "feature-outline",
  stateMunicipalOutline: "state-municipal-outline",
  featureHover: "feature-hover",
  stateOutline: "state-outline",
  stateHover: "state-hover",
  areaOutline: "area-outline",
  selectionFeatures: "selection-features",
  selectionStates: "selection-states",
} as const;

// Semitransparente: o basemap (relevo, litoral) continua legível sob as classes.
const INDICATOR_FILL_OPACITY = 0.85;

// Estilo chapado do Figma ("Novos painéis", opt-in via `flat`): sem ladrilhos,
// o oceano é azul claro e os estados vizinhos ficam cinza. O contorno estadual
// é branco e fino para separar os estados sobre o preenchimento opaco.
export const FLAT_OCEAN_COLOR = "#d3f2fa";
export const FLAT_NEIGHBOUR_COLOR = "#dcdbdc";
export const FLAT_STATE_OUTLINE = { color: "#ffffff", width: 1.5 } as const;

// Contornos do qgz chegam pelo setIndicatorPaint; até lá, nada aparece.
const UNPAINTED_LINE: LineStyle = { color: "rgba(0, 0, 0, 0)", width: 0 };
const HOVER_OUTLINE: LineStyle = { color: "#111827", width: 2 };
const AREA_OUTLINE: LineStyle = { color: "#374151", width: 1 };
const SELECTION_OUTLINE: LineStyle = { color: "#1f2937", width: 2.5 };

const EMPTY_COLLECTION: FeatureCollection = {
  type: "FeatureCollection",
  features: [],
};

// promoteId: o `code` vira o id da feição — o hover usa feature-state por id.
function featureSource(): GeoJSONSourceSpecification {
  return { type: "geojson", data: EMPTY_COLLECTION, promoteId: "code" };
}

function basemapSource(kind: BasemapKind): RasterSourceSpecification {
  const basemap = BASEMAPS[kind];

  return {
    type: "raster",
    tiles: [basemap.tiles],
    tileSize: 256,
    attribution: basemap.attribution,
    ...(basemap.maxzoom === undefined ? {} : { maxzoom: basemap.maxzoom }),
  };
}

function basemapLayer(kind: BasemapKind, active: BasemapKind) {
  return {
    id: basemapLayerId(kind),
    type: "raster",
    source: basemapLayerId(kind),
    layout: { visibility: kind === active ? "visible" : "none" },
  } satisfies LayerSpecification;
}

type LineStyle = { color: string; width: number };

function lineLayer(
  id: string,
  source: string,
  line: LineStyle,
  visibility: "visible" | "none" = "visible",
): LineLayerSpecification {
  return {
    id,
    type: "line",
    source,
    layout: { visibility },
    paint: { "line-color": line.color, "line-width": line.width },
  };
}

function indicatorFillLayer(): LayerSpecification {
  return {
    id: PANEL_MAP_LAYER.indicatorFill,
    type: "fill",
    source: PANEL_MAP_SOURCE.features,

    // Transparente até o setIndicatorPaint (o padrão do MapLibre é preto).
    paint: {
      "fill-color": "rgba(0, 0, 0, 0)",
      "fill-opacity": INDICATOR_FILL_OPACITY,
    },
  };
}

// Filtro que não casa nenhuma feição: o véu "desligado". PERF: o véu nunca usa
// `visibility: none`. O MapLibre só carrega os tiles de uma fonte quando alguma
// camada dela está visível; a parte do estado fora da área (`areaStatesOutside`)
// só tem esta camada e, oculta, começava a gerar os tiles no clique. Durante o
// enquadramento o estado escolhido aparecia inteiro, sem o véu na parte de fora
// da área, e só depois ela escurecia.
export const VEIL_MATCHES_NOTHING: FilterSpecification = [
  "==",
  ["get", "code"],
  "",
];

function veilLayer(id: string, source: string): LayerSpecification {
  return {
    id,
    type: "fill",
    source,
    filter: VEIL_MATCHES_NOTHING,
    paint: { "fill-color": VEIL_COLOR, "fill-opacity": VEIL_OPACITY },
  };
}

// Destaque da legenda: escondido até o setClassHighlight, que decide por
// feição a opacidade (0 na classe destacada, 1 nas outras: cinza sólido,
// cobrindo também o raster da aridez). Fica sob o véu e a seleção.
function classMutedLayer(): LayerSpecification {
  return {
    id: PANEL_MAP_LAYER.classMuted,
    type: "fill",
    source: PANEL_MAP_SOURCE.features,
    layout: { visibility: "none" },
    paint: { "fill-color": CLASS_MUTED_COLOR, "fill-opacity": 0 },
  };
}

// Limites conforme o zoom, um nível antes dos limiares do recorte
// (mapRecorte): a área de interesse e os estados em qualquer zoom (decisão do
// usuário, 24/11/2026); os municípios a partir de MUNICIPAL_LINES_ZOOM. Assim a
// divisa municipal já aparece antes de o zoom filtrar por ela. O preenchimento
// das classes, o véu e a seleção aparecem em qualquer zoom. INTENTIONAL: com feições de
// estado (IDH), o contorno delas aparece em qualquer zoom; sem ele a antiga
// malha rosa da vista Estados do perfil virava uma mancha só (decisão do
// controlador, 24/11/2026; a vista saiu depois, a regra ficou para o IDH).
function withMinZoom<Layer extends LayerSpecification>(
  layer: Layer,
  minzoom: number,
): Layer {
  return { ...layer, minzoom };
}

function featureOutlineLayer(municipal: boolean): LayerSpecification {
  const { featureOutline } = PANEL_MAP_LAYER;
  const layer = lineLayer(
    featureOutline,
    PANEL_MAP_SOURCE.features,
    UNPAINTED_LINE,
  );

  return municipal ? withMinZoom(layer, MUNICIPAL_LINES_ZOOM) : layer;
}

function stateOutlineLayer(): LayerSpecification {
  const { states } = PANEL_MAP_SOURCE;

  return lineLayer(PANEL_MAP_LAYER.stateOutline, states, UNPAINTED_LINE);
}

// WHY o hover não tem minzoom: não é limite, é o sinal de qual feição o
// tooltip está nomeando, em qualquer zoom (decisão do controlador). Há um por
// fonte: o das feições e o dos estados recortados pela área (hover por estado
// só com a área de interesse, `hoverLevelFor`; só a parte do estado dentro da
// área acende); o dos estados fica acima do contorno estadual.
function hoverLayer(id: string, source: string): LayerSpecification {
  const hovered: ExpressionSpecification = [
    "boolean",
    ["feature-state", "hover"],
    false,
  ];
  const layer = lineLayer(id, source, HOVER_OUTLINE);

  return {
    ...layer,
    paint: { ...layer.paint, "line-opacity": ["case", hovered, 1, 0] },
  };
}

// Sem área escolhida, o filtro não casa nada; o setIndicatorPaint troca.
function areaOutlineLayer(): LayerSpecification {
  const { areaOutline } = PANEL_MAP_LAYER;

  return {
    ...lineLayer(areaOutline, PANEL_MAP_SOURCE.areas, AREA_OUTLINE),
    filter: ["==", ["get", "area"], ""],
  };
}

// Camadas acima dos basemaps, de baixo para cima. O véu da parte do estado
// escolhido fora da área usa a forma exata dela (`area-states-outside`), por
// cima do preenchimento como os outros véus. INTENTIONAL: não um véu do estado
// inteiro sob o preenchimento — o preenchimento é 85% opaco e o cinza
// apareceria dentro da área (decisão do controlador, 24/11/2026).
function overlayLayers(municipal: boolean): LayerSpecification[] {
  const { features, states, areaStates, areaStatesOutside } = PANEL_MAP_SOURCE;
  const layer = PANEL_MAP_LAYER;

  return [
    indicatorFillLayer(),
    classMutedLayer(),
    veilLayer(layer.veilStates, states),
    veilLayer(layer.veilOutsideArea, areaStatesOutside),
    veilLayer(layer.veilFeatures, features),
    featureOutlineLayer(municipal),

    // Sem minzoom: os municípios do estado escolhido, ligada pelo
    // setStateMunicipalLines (stateMunicipalLinesFilter).
    lineLayer(layer.stateMunicipalOutline, features, UNPAINTED_LINE, "none"),
    hoverLayer(layer.featureHover, features),
    stateOutlineLayer(),
    hoverLayer(layer.stateHover, areaStates),
    areaOutlineLayer(),
    lineLayer(layer.selectionFeatures, features, SELECTION_OUTLINE, "none"),
    lineLayer(layer.selectionStates, areaStates, SELECTION_OUTLINE, "none"),
  ];
}

// Fundo do modo chapado: o oceano é o fundo do mapa e os vizinhos (estados
// fora do recorte, sem preenchimento do indicador) ficam cinza logo acima.
function flatBackdropLayers(): LayerSpecification[] {
  const { flatOcean, flatStates } = PANEL_MAP_LAYER;

  return [
    {
      id: flatOcean,
      type: "background",
      paint: { "background-color": FLAT_OCEAN_COLOR },
    },
    {
      id: flatStates,
      type: "fill",
      source: PANEL_MAP_SOURCE.states,
      paint: { "fill-color": FLAT_NEIGHBOUR_COLOR },
    },
  ];
}

/**
 * Fontes raster dos dois basemaps (Satélite e Padrão), por id de camada. O
 * mapa-múndi da Exportação usa as mesmas dos mapas municipais.
 *
 * @example const sources = { ...basemapSources(), países: { type: "geojson", data } }
 */
export function basemapSources(): StyleSpecification["sources"] {
  return Object.fromEntries(
    BASEMAP_KINDS.map((kind) => [basemapLayerId(kind), basemapSource(kind)]),
  );
}

function panelMapSources(flat: boolean): StyleSpecification["sources"] {
  // WHY sem fontes de basemap no chapado: nenhum ladrilho é pedido nem creditado.
  const basemaps = flat ? {} : basemapSources();

  return {
    ...basemaps,
    [PANEL_MAP_SOURCE.features]: featureSource(),
    [PANEL_MAP_SOURCE.states]: featureSource(),
    [PANEL_MAP_SOURCE.areaStates]: featureSource(),
    [PANEL_MAP_SOURCE.areaStatesOutside]: featureSource(),
    [PANEL_MAP_SOURCE.areas]: featureSource(),
  };
}

/**
 * Estilo inicial do mapa dos painéis: os dois basemaps (só `basemap` visível),
 * as fontes GeoJSON vazias e todas as camadas na ordem de desenho. As cores do
 * indicador e os filtros chegam depois, pelo motor. `municipal`: as feições
 * são municípios (decide o zoom em que o contorno delas aparece).
 *
 * `flat`: estilo chapado do Figma, sem basemap (ver flatBackdropLayers); o
 * `basemap` é ignorado nele.
 *
 * @example new maplibre.Map({ container, style: panelMapStyle("padrao", true) })
 */
export function panelMapStyle(
  basemap: BasemapKind,
  municipal: boolean,
  flat = false,
): StyleSpecification {
  return {
    version: 8,
    sources: panelMapSources(flat),
    layers: [
      ...(flat ? flatBackdropLayers() : basemapLayers(basemap)),
      ...overlayLayers(municipal),
    ],
  };
}

/**
 * Camadas raster dos dois basemaps, só `basemap` visível; a troca é o
 * `showBasemap` (visibilidade), sem recarregar o estilo.
 *
 * @example basemapLayers("satelite").map((layer) => layer.id) // ["basemap-satelite", "basemap-padrao"]
 */
export function basemapLayers(basemap: BasemapKind): LayerSpecification[] {
  return BASEMAP_KINDS.map((kind) => basemapLayer(kind, basemap));
}
