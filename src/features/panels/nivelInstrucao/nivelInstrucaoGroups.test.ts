import { describe, expect, it } from "vitest";
import {
  buildNivelCorIdadeGrid,
  hasNivelCorIdadeShares,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";

describe("buildNivelCorIdadeGrid", () => {
  it("lays the shares out by age band, one per race in chart order", () => {
    const grid = buildNivelCorIdadeGrid([
      { faixa: "25 a 29 anos", cor: "Parda", share: 14.7 },
      { faixa: "60 anos ou mais", cor: "Amarela", share: 16.4 },
    ]);

    expect(grid.map(({ short }) => short)).toEqual([
      "25 a 29",
      "30 a 39",
      "40 a 49",
      "50 a 59",
      "60 ou +",
    ]);
    expect(grid[0].shares).toEqual([null, null, null, 14.7, null]);
    expect(grid[4].shares).toEqual([16.4, null, null, null, null]);
  });

  it("leaves out races the chart does not draw", () => {
    const grid = buildNivelCorIdadeGrid([
      { faixa: "25 a 29 anos", cor: "Sem declaração", share: 20 },
    ]);

    expect(grid[0].shares).toEqual([null, null, null, null, null]);
  });
});

describe("hasNivelCorIdadeShares", () => {
  it("is false when no race has anyone at the level", () => {
    expect(hasNivelCorIdadeShares(buildNivelCorIdadeGrid([]))).toBe(false);
  });

  it("is true with a single share, zero included", () => {
    const grid = buildNivelCorIdadeGrid([
      { faixa: "60 anos ou mais", cor: "Preta", share: 0 },
    ]);

    expect(hasNivelCorIdadeShares(grid)).toBe(true);
  });
});
