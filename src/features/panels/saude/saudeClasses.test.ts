import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { SAUDE_MAP_CLASSES } from "@/features/panels/saude/saudeClasses";

const labelOf = (value: number) =>
  classForValue([...SAUDE_MAP_CLASSES], value)?.label;

describe("SAUDE_MAP_CLASSES", () => {
  it("keeps each limit in the lower class, as the prototype labels say", () => {
    expect(labelOf(0)).toBe("0 a 100");
    expect(labelOf(100)).toBe("0 a 100");
    expect(labelOf(101)).toBe("101 a 500");
    expect(labelOf(1500)).toBe("501 a 1.500");
    expect(labelOf(3001)).toBe("Mais de 3.000");
  });

  it("paints a municipality above the prototype's 8.000 ceiling", () => {
    expect(labelOf(12_000)).toBe("Mais de 3.000");
  });
});
