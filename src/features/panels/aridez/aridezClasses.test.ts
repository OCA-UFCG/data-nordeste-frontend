import { describe, expect, it } from "vitest";
import {
  asdArea,
  asdShare,
  classifiedArea,
  classShares,
  EMPTY_ARIDEZ_AREAS,
  chartShares,
  rankAridezClasses,
  unclassifiedArea,
} from "@/features/panels/aridez/aridezClasses";

const AREAS = { arido: 10, semiarido: 770, subumido: 230, umido: 540 };

describe("aridez classes", () => {
  it("sums the four classes as the classified area", () => {
    expect(classifiedArea(AREAS)).toBe(1550);
  });

  it("leaves the humid class out of the ASD", () => {
    expect(asdArea(AREAS)).toBe(1010);
    expect(asdShare(AREAS)).toBeCloseTo(65.16, 2);
  });

  it("returns zero shares without classified area", () => {
    expect(asdShare(EMPTY_ARIDEZ_AREAS)).toBe(0);
    expect(classShares(EMPTY_ARIDEZ_AREAS).umido).toBe(0);
  });

  it("ranks classes with area from the largest, keeping index order on ties", () => {
    const ranked = rankAridezClasses({
      arido: 0,
      semiarido: 5,
      subumido: 5,
      umido: 9,
    });

    expect(ranked.map(({ item }) => item.key)).toEqual([
      "umido",
      "semiarido",
      "subumido",
    ]);
  });
});

describe("unclassifiedArea", () => {
  it("is the territory minus the classified area", () => {
    expect(
      unclassifiedArea(10, { arido: 1, semiarido: 2, subumido: 3, umido: 0 }),
    ).toBe(4);
  });

  // O raster e a malha medem a área de jeitos diferentes.
  it("never goes below zero when the raster measures more than the mesh", () => {
    expect(
      unclassifiedArea(5, { arido: 0, semiarido: 6, subumido: 0, umido: 0 }),
    ).toBe(0);
  });
});

describe("chartShares", () => {
  it("splits the total area, Sem dados included", () => {
    const shares = chartShares({
      arido: 0,
      semiarido: 3,
      subumido: 0,
      umido: 0,
      semDados: 1,
    });

    expect(shares.semiarido).toBe(75);
    expect(shares.semDados).toBe(25);
  });
});
