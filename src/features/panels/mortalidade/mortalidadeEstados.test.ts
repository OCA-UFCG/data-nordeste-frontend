import { describe, expect, it } from "vitest";
import { mortalidadeTaxaPorEstado } from "@/features/panels/mortalidade/mortalidadeEstados";
import type { MortalidadeMunicipio } from "@/features/panels/mortalidade/mortalidadePanel";

const municipio = (
  uf: string,
  nascidos: number,
  obitos: number,
): MortalidadeMunicipio => ({
  cdMun: `${uf}-${nascidos}`,
  uf,
  nome: uf,
  nascidos,
  obitos,
  taxa: nascidos > 0 ? (obitos * 1000) / nascidos : null,
});

describe("mortalidadeTaxaPorEstado", () => {
  // Regressão: o mapa somava as taxas municipais no hover do estado
  // (111,11 + 10 = 121,11 aqui), em vez da taxa das somas.
  it("computes the state rate from summed counts, not summed rates", () => {
    const taxas = mortalidadeTaxaPorEstado([
      municipio("PB", 18, 2),
      municipio("PB", 1000, 10),
    ]);

    expect(taxas.get("PB")?.toFixed(2)).toBe("11.79");
  });

  it("keeps each state apart and skips a state without births", () => {
    const taxas = mortalidadeTaxaPorEstado([
      municipio("PE", 500, 5),
      municipio("SE", 0, 0),
    ]);

    expect(taxas.get("PE")).toBe(10);
    expect(taxas.has("SE")).toBe(false);
  });
});
