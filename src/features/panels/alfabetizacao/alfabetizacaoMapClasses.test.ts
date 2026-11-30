import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { ALFABETIZACAO_MAP_CLASSES } from "@/features/panels/alfabetizacao/alfabetizacaoMapClasses";

const labelFor = (taxa: number) =>
  classForValue([...ALFABETIZACAO_MAP_CLASSES], taxa)?.label;

describe("ALFABETIZACAO_MAP_CLASSES", () => {
  it("puts each one-decimal rate in the Figma class", () => {
    expect(labelFor(0)).toBe("0%");
    expect(labelFor(0.1)).toBe("0,1% a 64,9%");
    expect(labelFor(64.9)).toBe("0,1% a 64,9%");
    expect(labelFor(65)).toBe("65% a 79,9%");
    expect(labelFor(90)).toBe("90% ou mais");
    expect(labelFor(100)).toBe("90% ou mais");
  });
});
