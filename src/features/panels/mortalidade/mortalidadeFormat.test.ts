import { describe, expect, it } from "vitest";
import {
  formatContagemCompacta,
  formatTaxaMortalidade,
} from "@/features/panels/mortalidade/mortalidadeFormat";

describe("formatTaxaMortalidade", () => {
  it("writes two decimals with a comma", () => {
    expect(formatTaxaMortalidade(8907 / 679.235)).toBe("13,11");
    expect(formatTaxaMortalidade(2000 / 18)).toBe("111,11");
  });
});

describe("formatContagemCompacta", () => {
  it("matches the Figma big numbers and state columns", () => {
    expect(formatContagemCompacta(679235)).toBe("679 mil");
    expect(formatContagemCompacta(8907)).toBe("8,9 mil");
    expect(formatContagemCompacta(2335)).toBe("2,3 mil");
    expect(formatContagemCompacta(442, 2335)).toBe("0,4 mil");
  });

  it("keeps a small count whole without a reference", () => {
    expect(formatContagemCompacta(442)).toBe("442");
  });
});
