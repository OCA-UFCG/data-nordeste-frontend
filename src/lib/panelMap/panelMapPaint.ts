import type {
  ExpressionSpecification,
  FilterSpecification,
  GeoJSONSource,
  Map as MaplibreMap,
} from "maplibre-gl";

import type { QgisOutline } from "@/features/panelMap/geodataTypes";
import {
  type AreaStates,
  areaFilter,
  type FitSources,
  type veilFilters,
} from "@/features/panelMap/mapLayers";
import { visibleStateOutline } from "@/features/panelMap/qgisPaint";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import {
  BASEMAP_KINDS,
  basemapLayerId,
  type BasemapKind,
} from "@/lib/panelMap/basemaps";
import {
  FLAT_STATE_OUTLINE,
  PANEL_MAP_LAYER,
  PANEL_MAP_SOURCE,
  VEIL_MATCHES_NOTHING,
} from "@/lib/panelMap/panelMapStyle";

export type IndicatorPaint = {
  color: ExpressionSpecification;
  outline: QgisOutline;
  stateOutline: QgisOutline;
  area: TerritorialArea;
};

export type VeilFilters = ReturnType<typeof veilFilters>;

/** Mostra só a camada do basemap escolhido. */
export function showBasemap(map: MaplibreMap, active: BasemapKind): void {
  BASEMAP_KINDS.forEach((kind) =>
    map.setLayoutProperty(
      basemapLayerId(kind),
      "visibility",
      kind === active ? "visible" : "none",
    ),
  );
}

function geojsonSource(map: MaplibreMap, id: string): GeoJSONSource {
  const source = map.getSource<GeoJSONSource>(id);

  if (!source) {
    throw new Error(
      `Panel map source "${id}" is missing; expected one of the GeoJSON sources declared in panelMapStyle.`,
    );
  }

  return source;
}

/** Troca os dados das três fontes GeoJSON (feições, estados e áreas). */
export function setSourceData(map: MaplibreMap, sources: FitSources): void {
  geojsonSource(map, PANEL_MAP_SOURCE.features).setData(sources.features);
  geojsonSource(map, PANEL_MAP_SOURCE.states).setData(sources.states);
  geojsonSource(map, PANEL_MAP_SOURCE.areas).setData(sources.areas);
}

/**
 * Troca os estados partidos pela área de interesse: a parte de dentro (hover
 * e seleção de estado) e a de fora (véu do estado escolhido).
 */
export function setAreaStatesData(map: MaplibreMap, states: AreaStates): void {
  geojsonSource(map, PANEL_MAP_SOURCE.areaStates).setData(states.inside);
  geojsonSource(map, PANEL_MAP_SOURCE.areaStatesOutside).setData(
    states.outside,
  );
}

function paintLine(map: MaplibreMap, layerId: string, outline: QgisOutline) {
  map.setPaintProperty(layerId, "line-color", outline.color);
  map.setPaintProperty(layerId, "line-width", outline.widthPx);
}

/**
 * Cores do indicador, contornos do qgz e a área de interesse: só as feições da
 * área são pintadas, e o limite da área ganha um traço fino.
 */
export function paintIndicator(map: MaplibreMap, paint: IndicatorPaint): void {
  const inArea = areaFilter(paint.area);
  const { indicatorFill, classMuted, featureOutline, featureHover } =
    PANEL_MAP_LAYER;

  map.setPaintProperty(indicatorFill, "fill-color", paint.color);
  [indicatorFill, classMuted, featureOutline, featureHover].forEach((layerId) =>
    map.setFilter(layerId, inArea),
  );
  paintLine(map, featureOutline, paint.outline);
  paintLine(map, PANEL_MAP_LAYER.stateMunicipalOutline, paint.outline);
  paintLine(
    map,
    PANEL_MAP_LAYER.stateOutline,
    visibleStateOutline(paint.stateOutline),
  );
  map.setFilter(PANEL_MAP_LAYER.areaOutline, [
    "==",
    ["get", "area"],
    paint.area,
  ]);
}

/**
 * Ajustes do modo chapado, depois do paintIndicator: o preenchimento é opaco
 * (sem o 0.85 que deixa o basemap aparecer) e o contorno estadual é branco.
 *
 * @example applyFlatPaint(map) // após paintIndicator(map, paint)
 */
export function applyFlatPaint(map: MaplibreMap): void {
  map.setPaintProperty(PANEL_MAP_LAYER.indicatorFill, "fill-opacity", 1);
  map.setPaintProperty(
    PANEL_MAP_LAYER.stateOutline,
    "line-color",
    FLAT_STATE_OUTLINE.color,
  );
  map.setPaintProperty(
    PANEL_MAP_LAYER.stateOutline,
    "line-width",
    FLAT_STATE_OUTLINE.width,
  );

  // O perímetro da área também é branco no Figma; o cinza-escuro do padrão
  // (`AREA_OUTLINE`) só faz sentido sobre o basemap.
  map.setPaintProperty(
    PANEL_MAP_LAYER.areaOutline,
    "line-color",
    FLAT_STATE_OUTLINE.color,
  );
}

// Filtro nulo = camada escondida (o véu e a seleção somem sem recorte).
function filterOrHide(
  map: MaplibreMap,
  layerId: string,
  filter: FilterSpecification | null,
): void {
  map.setLayoutProperty(layerId, "visibility", filter ? "visible" : "none");
  if (filter) map.setFilter(layerId, filter);
}

// O véu sem recorte casa nada em vez de esconder a camada: ver
// `VEIL_MATCHES_NOTHING` (os tiles da fonte já estão prontos no clique).
function setVeilFilter(
  map: MaplibreMap,
  layerId: string,
  filter: FilterSpecification | null,
): void {
  map.setFilter(layerId, filter ?? VEIL_MATCHES_NOTHING);
}

/**
 * Véu cinza sobre o que está fora do recorte: os outros estados, a parte do(s)
 * estado(s) escolhido(s) fora da área de interesse e, no nível município, os
 * outros municípios.
 */
export function applyVeil(map: MaplibreMap, veil: VeilFilters): void {
  setVeilFilter(map, PANEL_MAP_LAYER.veilStates, veil.states);
  setVeilFilter(map, PANEL_MAP_LAYER.veilOutsideArea, veil.selectedStates);
  setVeilFilter(map, PANEL_MAP_LAYER.veilFeatures, veil.features);
}

/**
 * Contorno grosso da seleção. O filtro casa por `code`, que pode ser de
 * município ou de UF; aplicado às duas fontes, cada uma só casa os seus. O de
 * estado vem dos estados recortados: contorna só a parte dentro da área.
 */
export function applySelection(
  map: MaplibreMap,
  filter: FilterSpecification | null,
): void {
  filterOrHide(map, PANEL_MAP_LAYER.selectionFeatures, filter);
  filterOrHide(map, PANEL_MAP_LAYER.selectionStates, filter);
}

/**
 * Limites dos municípios do estado escolhido em qualquer zoom, com o traço da
 * malha municipal do qgz. Null esconde (sem estado, a malha segue o minzoom).
 */
export function applyStateMunicipalLines(
  map: MaplibreMap,
  filter: FilterSpecification | null,
): void {
  filterOrHide(map, PANEL_MAP_LAYER.stateMunicipalOutline, filter);
}

/**
 * Destaque da legenda: as feições da área fora de `filter` ficam cinza sólido
 * (`CLASS_MUTED_COLOR`); as da classe destacada mantêm a cor ou o raster.
 * Null desliga.
 */
export function applyClassHighlight(
  map: MaplibreMap,
  filter: FilterSpecification | null,
): void {
  const { classMuted } = PANEL_MAP_LAYER;

  map.setLayoutProperty(classMuted, "visibility", filter ? "visible" : "none");
  if (!filter) return;

  // WHY a condição na opacidade e não no filtro da camada: o filtro já é o da
  // área (paintIndicator), e fora dela não há cor para cobrir.
  const inClass = filter as ExpressionSpecification;

  map.setPaintProperty(classMuted, "fill-opacity", ["case", inClass, 0, 1]);
}
