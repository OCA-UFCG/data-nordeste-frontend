import type { FeatureCollection } from "geojson";

import type {
  GeodataStyles,
  MapFeatureProps,
  QgisClass,
} from "@/features/panelMap/geodataTypes";
import { yearField } from "@/features/panelMap/qgisPaint";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

export type PanelValuesGeodata = {
  styles: GeodataStyles;
  features: FeatureCollection;
};

export type PanelValuesInput = {
  ano: number;

  // Número de cada município por `code` IBGE; sem número = "sem dado".
  values: ReadonlyMap<string, number>;

  // Classes na semântica do QGIS (`classForValue`): a 1ª fechada nos dois
  // lados, as demais abertas embaixo.
  classes: readonly QgisClass[];

  // Rótulo da pílula "sem dado" da legenda deste painel (ex.: "Sem dados").
  noDataLabel?: string;

  // Número do município ausente dos `values`. Sem ele, ausente = "sem dado".
  // INTENTIONAL: a exportação passa 0 — a consulta só traz quem exportou.
  missingValue?: number;
};

const withYearValue = (
  props: MapFeatureProps,
  field: string,
  values: ReadonlyMap<string, number>,
  missingValue: number | null,
): MapFeatureProps => ({
  ...props,
  [field]: values.get(props.code) ?? missingValue,
});

/**
 * O indicador `valores` pronto para o mapa: grava o número de cada município
 * em `v<ano>` na malha e as `classes` como estilo do indicador, com o contorno
 * dos estados (o mesmo #666666 dos `.qgz`). Daí em diante, preenchimento,
 * legenda, destaque, tooltip e cartaz funcionam como no PIB.
 *
 * @example withPanelValues({ styles, features: municipios }, { ano: 2022, values: taxas, classes }).features.features[0].properties.v2022 // 23.16
 */
export function withPanelValues(
  geodata: PanelValuesGeodata,
  { ano, values, classes, noDataLabel, missingValue }: PanelValuesInput,
): PanelValuesGeodata {
  const field = yearField(ano);
  const { styles, features } = geodata;
  const style = {
    attribute: field,
    classes: [...classes],
    outline: styles.stateOutline,
    ...(noDataLabel ? { noDataLabel } : {}),
  };

  return {
    styles: { ...styles, indicators: { ...styles.indicators, valores: style } },
    features: {
      ...features,
      features: features.features.map((feature) => ({
        ...feature,
        properties: withYearValue(
          feature.properties as MapFeatureProps,
          field,
          values,
          missingValue ?? null,
        ),
      })),
    },
  };
}

/**
 * Estados recortados pela área (`estados_<area>.geojson`, só `code` e `name`)
 * como feições do mapa: a sigla vira também a `uf` e a feição é marcada na
 * área. WHY: o preenchimento, o hover e o ranking filtram as feições pela
 * marca da área e acham o estado pela `uf`, como nos municípios.
 *
 * @example asAreaStateFeatures(estadosSudene, "sudene").features[0].properties // { code: "AL", name: "Alagoas", uf: "AL", sudene: 1 }
 */
export function asAreaStateFeatures(
  states: FeatureCollection,
  area: TerritorialArea,
): FeatureCollection {
  return {
    ...states,
    features: states.features.map((feature) => ({
      ...feature,
      properties: {
        ...feature.properties,
        uf: feature.properties?.code,
        [area]: 1,
      },
    })),
  };
}

/**
 * Mesmo conteúdo em dois mapas de números. O painel monta um Map novo a cada
 * resposta do servidor; comparar o conteúdo evita reenviar a malha ao motor
 * (e reenquadrar) quando só o Estado do filtro mudou.
 *
 * @example sameValues(new Map([["a", 1]]), new Map([["a", 1]])) // true
 */
export function sameValues(
  a: ReadonlyMap<string, number>,
  b: ReadonlyMap<string, number>,
): boolean {
  if (a === b) return true;
  if (a.size !== b.size) return false;

  for (const [code, value] of a) {
    if (b.get(code) !== value) return false;
  }

  return true;
}

/**
 * Mesmas classes (limites, rótulos e cores), na mesma ordem.
 *
 * @example sameClasses(classes, [...classes]) // true
 */
export function sameClasses(
  a: readonly QgisClass[],
  b: readonly QgisClass[],
): boolean {
  if (a === b) return true;

  return (
    a.length === b.length &&
    a.every(
      (item, index) =>
        item.lower === b[index].lower &&
        item.upper === b[index].upper &&
        item.label === b[index].label &&
        item.color === b[index].color,
    )
  );
}
