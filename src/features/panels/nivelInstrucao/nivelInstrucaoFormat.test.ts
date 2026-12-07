import { describe, expect, it } from "vitest";
import {
  formatAdultosEscala,
  formatAdultosTick,
  formatPctCurto,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";

describe("formatPctCurto", () => {
  it("writes one decimal, as in the prototype text", () => {
    expect(formatPctCurto(44.6294)).toBe("44,6%");
    expect(formatPctCurto(29.5645)).toBe("29,6%");
  });

  it("drops the decimal when it rounds to zero", () => {
    expect(formatPctCurto(13.0173)).toBe("13%");
  });
});

describe("formatAdultosEscala", () => {
  it("writes every column in the unit of the largest one", () => {
    expect(formatAdultosEscala(779_993, 4_494_747)).toBe("0,8 Mi");
    expect(formatAdultosEscala(869_864, 1_321_145, 2)).toBe("0,87 Mi");
  });
});

describe("formatAdultosTick", () => {
  it("drops the ,0 from round axis ticks, zero included", () => {
    expect(formatAdultosTick(0, 4_494_747)).toBe("0 Mi");
    expect(formatAdultosTick(2_000_000, 4_494_747)).toBe("2 Mi");
    expect(formatAdultosTick(2_500_000, 4_494_747)).toBe("2,5 Mi");
  });

  it("lets a tick above the largest value climb a scale", () => {
    expect(formatAdultosTick(1_000_000, 800_000)).toBe("1 Mi");
  });
});
