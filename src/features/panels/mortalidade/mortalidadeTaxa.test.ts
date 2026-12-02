import { describe, expect, it } from "vitest";
import { taxaMortalidadeInfantil } from "@/features/panels/mortalidade/mortalidadeTaxa";

describe("taxaMortalidadeInfantil", () => {
  it("matches the Figma rate for the Nordeste in 2025", () => {
    expect(taxaMortalidadeInfantil(8907, 679235)?.toFixed(2)).toBe("13.11");
  });

  it("has no rate without live births", () => {
    expect(taxaMortalidadeInfantil(0, 0)).toBeNull();
  });
});
