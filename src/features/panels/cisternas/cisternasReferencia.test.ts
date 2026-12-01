import { describe, expect, it } from "vitest";
import { cisternasMesParcial } from "@/features/panels/cisternas/cisternasReferencia";

describe("cisternasMesParcial", () => {
  it("names the last month of a partial year", () => {
    expect(cisternasMesParcial(4)).toBe("abril");
    expect(cisternasMesParcial(1)).toBe("janeiro");
  });

  it("returns null for a complete year", () => {
    expect(cisternasMesParcial(12)).toBeNull();
  });

  it("returns null without a reference month", () => {
    expect(cisternasMesParcial(null)).toBeNull();
    expect(cisternasMesParcial(0)).toBeNull();
  });
});
