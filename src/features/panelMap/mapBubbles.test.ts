import type { FeatureCollection } from "geojson";
import { describe, expect, it } from "vitest";

import {
  bubbleRadius,
  featureCenter,
  placeBubbles,
} from "@/features/panelMap/mapBubbles";
import { stateLabelsFor } from "@/features/panelMap/stateLabels";

const square = (x: number, y: number, size: number) => [
  [x, y],
  [x + size, y],
  [x + size, y + size],
  [x, y + size],
  [x, y],
];

const municipios: FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { code: "2611606", name: "Recife", uf: "PE" },
      geometry: { type: "Polygon", coordinates: [square(-35, -8, 0.2)] },
    },
  ],
};

const places = { states: stateLabelsFor("sudene"), features: municipios };

describe("bubbleRadius", () => {
  it("vai do mínimo (7 px) ao máximo (29 px) pela raiz do valor", () => {
    expect(bubbleRadius(50, 50)).toBe(29);
    expect(bubbleRadius(0, 50)).toBe(7);
    expect(bubbleRadius(25, 100)).toBe(18);
  });

  it("não divide por zero quando não há máximo", () => {
    expect(bubbleRadius(0, 0)).toBe(7);
  });
});

describe("featureCenter", () => {
  it("devolve o centro de um polígono", () => {
    const [lng, lat] = featureCenter({
      type: "Polygon",
      coordinates: [square(0, 0, 2)],
    })!;

    expect(lng).toBeCloseTo(1);
    expect(lat).toBeCloseTo(1);
  });

  // Município com ilha: o círculo vai no continente, o maior polígono.
  it("usa o maior polígono de um multipolígono", () => {
    const [lng] = featureCenter({
      type: "MultiPolygon",
      coordinates: [[square(10, 0, 0.1)], [square(0, 0, 4)]],
    })!;

    expect(lng).toBeCloseTo(2);
  });

  it("devolve null para geometria sem área", () => {
    expect(featureCenter({ type: "Point", coordinates: [0, 0] })).toBeNull();
  });
});

describe("placeBubbles", () => {
  it("põe a UF no ponto da sigla e o município no centro dele", () => {
    const placed = placeBubbles(
      new Map([
        ["PE", { value: 4, label: "4" }],
        ["2611606", { value: 1, label: "1" }],
      ]),
      places,
    );

    expect(placed.map((bubble) => bubble.code)).toEqual(["PE", "2611606"]);
    expect(placed[0]).toMatchObject({ lng: -37.6, lat: -8.4, radius: 29 });
    expect(placed[1].lng).toBeCloseTo(-34.9);
  });

  it("deixa de fora valor zero e código sem lugar no mapa", () => {
    const placed = placeBubbles(
      new Map([
        ["BA", { value: 0, label: "0" }],
        ["9999999", { value: 3, label: "3" }],
        ["MG", { value: 2, label: "2" }],
      ]),
      places,
    );

    expect(placed.map((bubble) => bubble.code)).toEqual(["MG"]);
  });

  it("com `at`, usa o ponto dado em vez do lugar do código", () => {
    const [bubble] = placeBubbles(
      new Map([["CE|Pacoti", { value: 1, label: "1", at: [-38.9, -4.2] }]]),
      places,
    );

    expect(bubble).toMatchObject({ lng: -38.9, lat: -4.2 });
  });

  // Os maiores primeiro: desenhados na ordem, os pequenos ficam por cima.
  it("ordena do maior para o menor", () => {
    const placed = placeBubbles(
      new Map([
        ["CE", { value: 1, label: "1" }],
        ["BA", { value: 9, label: "9" }],
      ]),
      places,
    );

    expect(placed.map((bubble) => bubble.code)).toEqual(["BA", "CE"]);
  });
});
