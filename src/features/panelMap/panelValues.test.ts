import type { FeatureCollection } from "geojson";
import { describe, expect, it } from "vitest";

import type {
  GeodataStyles,
  MapFeatureProps,
  QgisClass,
} from "@/features/panelMap/geodataTypes";
import { legendChips } from "@/features/panelMap/legendChips";
import {
  asAreaStateFeatures,
  sameClasses,
  sameValues,
  withPanelValues,
} from "@/features/panelMap/panelValues";
import { indicatorStyle } from "@/features/panelMap/qgisPaint";

const OUTLINE = { color: "#666666", widthPx: 0.57 };
const PIB_STYLE = { attribute: "pib_2023", classes: [], outline: OUTLINE };

const STYLES: GeodataStyles = {
  indicators: { pib: PIB_STYLE, demografia: PIB_STYLE, idh: PIB_STYLE },
  stateOutline: OUTLINE,
  aridez: [],
};

const municipio = (code: string, uf: string): MapFeatureProps => ({
  code,
  name: code,
  uf,
  nordeste: 1,
});

const MUNICIPIOS: FeatureCollection = {
  type: "FeatureCollection",
  features: [municipio("2611606", "PE"), municipio("2507507", "PB")].map(
    (properties) => ({
      type: "Feature",
      properties,
      geometry: { type: "Point", coordinates: [0, 0] },
    }),
  ),
};

const CLASSES: QgisClass[] = [
  { lower: 0, upper: 7, label: "≤ Média nacional (7%)", color: "#FFD65A" },
  { lower: 7, upper: 100, label: "Acima da média", color: "#943D0C" },
];

const valuesOf = (geodata: { features: FeatureCollection }) =>
  geodata.features.features.map((feature) => feature.properties?.v2022);

describe("withPanelValues", () => {
  const input = {
    ano: 2022,
    values: new Map([["2611606", 4.1]]),
    classes: CLASSES,
  };

  it("writes the panel number of each municipality in v<ano>", () => {
    const ready = withPanelValues(
      { styles: STYLES, features: MUNICIPIOS },
      input,
    );

    expect(valuesOf(ready)).toEqual([4.1, null]);
  });

  it("writes missingValue for the municipalities absent from the panel", () => {
    const ready = withPanelValues(
      { styles: STYLES, features: MUNICIPIOS },
      { ...input, missingValue: 0 },
    );

    expect(valuesOf(ready)).toEqual([4.1, 0]);
  });

  it("registers the panel classes as the style of the valores indicator", () => {
    const ready = withPanelValues(
      { styles: STYLES, features: MUNICIPIOS },
      input,
    );

    expect(indicatorStyle(ready.styles, "valores")).toEqual({
      attribute: "v2022",
      classes: CLASSES,
      outline: OUTLINE,
    });
    expect(ready.styles.indicators.pib).toBe(PIB_STYLE);
  });

  it("carries the panel no-data label to the legend", () => {
    const ready = withPanelValues(
      { styles: STYLES, features: MUNICIPIOS },
      { ...input, noDataLabel: "Sem dados" },
    );
    const chips = legendChips({
      ...ready,
      indicator: "valores",
      area: "nordeste",
      ano: 2022,
    });

    expect(chips.at(-1)?.label).toBe("Sem dados");
  });

  it("leaves the loaded geodata untouched", () => {
    withPanelValues({ styles: STYLES, features: MUNICIPIOS }, input);

    expect(valuesOf({ features: MUNICIPIOS })).toEqual([undefined, undefined]);
    expect(STYLES.indicators.valores).toBeUndefined();
  });
});

describe("indicatorStyle", () => {
  it("names the missing panel classes instead of failing later", () => {
    expect(() => indicatorStyle(STYLES, "valores")).toThrow(
      /indicator "valores" has no style/,
    );
  });
});

describe("sameValues", () => {
  it("compares the content, not the Map instance", () => {
    expect(sameValues(new Map([["a", 1]]), new Map([["a", 1]]))).toBe(true);
    expect(sameValues(new Map([["a", 1]]), new Map([["a", 2]]))).toBe(false);
    expect(sameValues(new Map([["a", 1]]), new Map())).toBe(false);
  });
});

describe("sameClasses", () => {
  it("compares limits, labels and colors in order", () => {
    expect(
      sameClasses(
        CLASSES,
        CLASSES.map((item) => ({ ...item })),
      ),
    ).toBe(true);
    expect(sameClasses(CLASSES, [...CLASSES].reverse())).toBe(false);
    expect(
      sameClasses(CLASSES, [{ ...CLASSES[0], label: "Outra" }, CLASSES[1]]),
    ).toBe(false);
  });
});

describe("asAreaStateFeatures", () => {
  const ESTADOS_SUDENE: FeatureCollection = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { code: "MG", name: "Minas Gerais" },
        geometry: { type: "Point", coordinates: [0, 0] },
      },
    ],
  };

  // O preenchimento e o ranking filtram pela marca da área; o hover acha o
  // estado pela `uf`.
  it("copia a sigla para a uf e marca o estado na área", () => {
    const [feature] = asAreaStateFeatures(ESTADOS_SUDENE, "sudene").features;

    expect(feature.properties).toEqual({
      code: "MG",
      name: "Minas Gerais",
      uf: "MG",
      sudene: 1,
    });
  });
});
