import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";

const labelOf = (value: number) =>
  classForValue([...MORTALIDADE_MAP_CLASSES], value)?.label;

describe("MORTALIDADE_MAP_CLASSES", () => {
  it("keeps each limit in the lower class", () => {
    expect(labelOf(0)).toBe("Baixo");
    expect(labelOf(10)).toBe("Baixo");
    expect(labelOf(10.01)).toBe("Médio");
    expect(labelOf(20)).toBe("Médio");
    expect(labelOf(20.01)).toBe("Alto");
  });

  it("paints the highest municipal rate of 2025", () => {
    expect(labelOf(111.11)).toBe("Alto");
  });
});
