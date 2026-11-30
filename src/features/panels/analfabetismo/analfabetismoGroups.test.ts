import { describe, expect, it } from "vitest";
import {
  buildCorIdadeGrid,
  shortPorteLabel,
} from "@/features/panels/analfabetismo/analfabetismoGroups";

describe("buildCorIdadeGrid", () => {
  it("returns the six age groups with one rate per race in chart order", () => {
    const grid = buildCorIdadeGrid([
      { faixa: "60 anos ou mais", cor: "Preta", taxa: 43.6 },
      { faixa: "60 anos ou mais", cor: "Amarela", taxa: 30.2 },
    ]);

    expect(grid.map((row) => row.faixa)).toEqual([
      "15 a 19 anos",
      "20 a 29 anos",
      "30 a 39 anos",
      "40 a 49 anos",
      "50 a 59 anos",
      "60 anos ou mais",
    ]);
    expect(grid[5].taxas).toEqual([30.2, null, null, null, 43.6]);
  });

  it("ignores groups the chart does not know", () => {
    const grid = buildCorIdadeGrid([
      { faixa: "10 a 14 anos", cor: "Parda", taxa: 1 },
      { faixa: "15 a 19 anos", cor: "Ignorada", taxa: 1 },
    ]);

    expect(grid.every((row) => row.taxas.every((taxa) => taxa === null))).toBe(
      true,
    );
  });
});

describe("shortPorteLabel", () => {
  it.each([
    ["Municípios com mais de 500 mil habitantes", "Mais de 500 mil"],
    ["Municípios com menos de 2 mil habitantes", "Menos de 2 mil"],
    ["Municípios com 2 mil a 5 mil habitantes", "2 mil a 5 mil"],
  ])("shortens %s", (porte, expected) => {
    expect(shortPorteLabel(porte)).toBe(expected);
  });
});
