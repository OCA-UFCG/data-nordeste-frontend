import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";

const labelOf = (value: number) =>
  classForValue([...MORTALIDADE_MAP_CLASSES], value)?.label;

describe("MORTALIDADE_MAP_CLASSES", () => {
  // Regressão: os limites provisórios (10 e 20) punham mais da metade dos
  // municípios numa classe diferente da do Power BI. Valores do mapa de lá.
  it("paints the classes of the Power BI", () => {
    expect(labelOf(0)).toBe("Baixo");
    expect(labelOf(18.99)).toBe("Baixo");
    expect(labelOf(19.01)).toBe("Médio");
    expect(labelOf(48.78)).toBe("Médio");
    expect(labelOf(50)).toBe("Médio");
    expect(labelOf(50.42)).toBe("Alto");
  });

  it("paints the highest municipal rate of 2025", () => {
    expect(labelOf(111.11)).toBe("Alto");
  });
});
