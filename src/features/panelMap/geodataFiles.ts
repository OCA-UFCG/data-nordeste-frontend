import type { PanelIndicator } from "@/features/panelMap/geodataTypes";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

/**
 * GeoJSON das feições do indicador, relativo ao GEODATA_DIR. A aridez e os
 * `valores` usam a malha municipal sem valores: os números vêm do painel.
 * Com `stateArea`, os `valores` usam os estados recortados pela área.
 * Ex.: `featureFileFor("aridez")` → `"vector/municipios.geojson"`;
 * `featureFileFor("valores", "sudene")` → `"vector/estados_sudene.geojson"`.
 */
export function featureFileFor(
  indicator: PanelIndicator,
  stateArea?: TerritorialArea,
): string {
  if (indicator === "valores" && stateArea) return areaStatesFileFor(stateArea);
  const fromPanel = indicator === "aridez" || indicator === "valores";
  const name = fromPanel ? "municipios" : indicator;

  return `vector/${name}.geojson`;
}

/**
 * Estados recortados pela área de interesse (a união dos municípios dela por
 * UF, gerada por `scripts/geodata`): o hover e a seleção de estado do mapa.
 * Ex.: `areaStatesFileFor("sudene")` → `"vector/estados_sudene.geojson"`.
 */
export function areaStatesFileFor(area: TerritorialArea): string {
  return `vector/estados_${area}.geojson`;
}

/**
 * A parte de cada estado fora da área (o estado inteiro menos a de dentro):
 * o véu do estado escolhido. Só UFs com município na área.
 * Ex.: `areaStatesOutsideFileFor("sudene")` → `"vector/estados_fora_sudene.geojson"`.
 */
export function areaStatesOutsideFileFor(area: TerritorialArea): string {
  return `vector/estados_fora_${area}.geojson`;
}
