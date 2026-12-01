import { describe, expect, it } from "vitest";
import { cisternasEscala } from "@/features/panels/cisternas/cisternasEscala";

describe("cisternasEscala", () => {
  it("uses millions from 1,000,000", () => {
    const escala = cisternasEscala(1_278_849);

    expect(escala.formatLabel(1_160_120)).toBe("1,16");
    expect(escala.formatTick(1_500_000)).toBe("1,5");
    expect(escala.suffix).toBe("valores em milhões");
    expect(escala.unidade).toBe("milhões");
  });

  it("uses thousands between 1,000 and 1,000,000", () => {
    const escala = cisternasEscala(12_789);

    expect(escala.formatLabel(12_789)).toBe("12,8");
    expect(escala.suffix).toBe("valores em milhares");
    expect(escala.unidade).toBe("milhares");
  });

  it("uses units below 1,000, without a suffix", () => {
    const escala = cisternasEscala(450);

    expect(escala.formatLabel(450)).toBe("450");
    expect(escala.suffix).toBeNull();
    expect(escala.unidade).toBeNull();
  });

  it('formats the axis zero as "0"', () => {
    expect(cisternasEscala(1_278_849).formatTick(0)).toBe("0");
  });
});
