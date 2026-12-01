import { describe, expect, it } from "vitest";
import { stackedShares } from "@/features/panels/stackedShares";

describe("stackedShares", () => {
  it("divide cada valor pelo total da barra", () => {
    // Fortaleza (CE) em 2022: coletado e caçamba (gamma, 01/12/2026).
    const [coletado, cacamba] = stackedShares([818_051, 38_783]);

    expect(coletado).toBeCloseTo(95.47, 2);
    expect(cacamba).toBeCloseTo(4.53, 2);
  });

  it("sem total, todas as partes ficam em zero", () => {
    expect(stackedShares([0, 0, 0])).toEqual([0, 0, 0]);
  });
});
