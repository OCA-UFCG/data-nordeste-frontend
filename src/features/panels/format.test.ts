import { describe, expect, it, vi } from "vitest";
import {
  formatEscala,
  formatNumber,
  formatNumberCompact,
  formatPercent,
  formatReais,
  formatNumberForStep,
  formatReaisAxis,
  formatReaisCompact,
  formatReaisExtenso,
} from "@/features/panels/format";

// Feedback dos painéis (10/12/2026, item 11): uma convenção só em gráficos,
// tabelas, legendas, rótulos e big numbers de todos os painéis.
describe("formatNumberCompact", () => {
  it("abbreviates thousand as mil and the larger scales as Mi, Bi and Tri", () => {
    expect(formatNumberCompact(68_810)).toBe("68,81 mil");
    expect(formatNumberCompact(32_580_000, 0)).toBe("33 Mi");
    expect(formatNumberCompact(2_826_480_653)).toBe("2,83 Bi");
    expect(formatNumberCompact(1_513_060_000_000)).toBe("1,51 Tri");
  });
});

describe("formatReaisCompact", () => {
  it("matches the Power BI cards for Nordeste 2017 in pt-BR words", () => {
    expect(formatReaisCompact(953_430_000_000)).toBe("R$ 953,43 Bi");
    expect(formatReaisCompact(16_652.57)).toBe("R$ 16,65 mil");
  });

  it("keeps the unit of the reference value, like the Power BI trend labels", () => {
    expect(formatReaisCompact(522_770_000_000, 2, 1.51e12)).toBe("R$ 0,52 Tri");
  });

  it("scales to trillions and millions", () => {
    expect(formatReaisCompact(1_513_060_000_000)).toBe("R$ 1,51 Tri");
    expect(formatReaisCompact(500_000_000, 0)).toBe("R$ 500 Mi");
  });

  it("keeps small values unscaled", () => {
    expect(formatReaisCompact(950)).toBe("R$ 950");
  });
});

describe("formatReaisAxis", () => {
  it("drops decimals only when the tick is a whole number in its scale", () => {
    expect(formatReaisAxis(2e12)).toBe("R$ 2 Tri");
    expect(formatReaisAxis(1.5e12)).toBe("R$ 1,5 Tri");
    expect(formatReaisAxis(900e9)).toBe("R$ 900 Bi");
    expect(formatReaisAxis(0)).toBe("R$ 0");
  });
});

describe("formatPercent", () => {
  it("uses a decimal comma", () => {
    expect(formatPercent(31.949, 2)).toBe("31,95%");
  });
});

describe("formatNumber and formatReais", () => {
  it("use pt-BR separators", () => {
    expect(formatNumber(54_658_515)).toBe("54.658.515");
    expect(formatNumber(0.7021, 3)).toBe("0,702");
    expect(formatReais(467.43)).toBe("R$ 467,43");
  });

  // Regressão: no painel de aridez cada clique no mapa formatava ~8 300
  // números (tooltip de todos os municípios), um Intl.NumberFormat novo por
  // número, e o mapa travava ~0,4 s no meio do enquadramento.
  it("reuse one Intl.NumberFormat per digit count instead of one per call", () => {
    formatNumber(1, 2);
    formatReais(1);
    const RealNumberFormat = Intl.NumberFormat;
    const numberFormat = vi
      .spyOn(Intl, "NumberFormat")
      .mockImplementation(function countedNumberFormat(locales, options) {
        return new RealNumberFormat(locales, options);
      });

    for (let index = 0; index < 1_000; index += 1) {
      formatNumber(index / 7, 2);
      formatReais(index);
    }

    expect(numberFormat).not.toHaveBeenCalled();
    expect(formatNumber(1 / 7, 2)).toBe("0,14");
  });
});

describe("formatNumberForStep", () => {
  it("gives distinct labels to ticks 200 thousand apart in millions", () => {
    const ticks = [1_600_000, 1_800_000, 2_000_000, 2_200_000, 2_400_000];

    expect(ticks.map((tick) => formatNumberForStep(tick, 200_000))).toEqual([
      "1,6 Mi",
      "1,8 Mi",
      "2,0 Mi",
      "2,2 Mi",
      "2,4 Mi",
    ]);
  });

  it("keeps whole labels when the step is whole in the scale", () => {
    expect(formatNumberForStep(45_000_000, 5_000_000)).toBe("45 Mi");
  });

  it("switches scale per value and keeps zero bare", () => {
    expect(formatNumberForStep(800_000, 400_000)).toBe("800 mil");
    expect(formatNumberForStep(0, 400_000)).toBe("0");
  });
});

describe("formatEscala", () => {
  it("escreve o número na escala do maior valor, sem a unidade", () => {
    expect(formatEscala(2_938_269_285, 3_010_264_161)).toBe("2,94");
    expect(formatEscala(5e8, 3e9)).toBe("0,50");
  });

  it("aceita outras casas e valores negativos", () => {
    expect(formatEscala(45_732, 75_293, 1)).toBe("45,7");
    expect(formatEscala(-63_345, 75_293, 1)).toBe("-63,3");
  });
});

describe("formatReaisExtenso", () => {
  it("escreve a escala por extenso, no singular de 1 a menos de 2", () => {
    expect(formatReaisExtenso(1_530_000)).toBe("R$ 1,53 milhão");
    expect(formatReaisExtenso(87_333_238.41)).toBe("R$ 87,33 milhões");
    expect(formatReaisExtenso(1_310_000_000)).toBe("R$ 1,31 bilhão");
  });

  it("deixa o número inteiro abaixo de mil", () => {
    expect(formatReaisExtenso(950)).toBe("R$ 950");
  });
});
