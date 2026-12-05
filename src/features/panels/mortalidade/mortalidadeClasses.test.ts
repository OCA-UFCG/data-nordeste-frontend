import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";

const labelOf = (value: number) =>
  classForValue([...MORTALIDADE_MAP_CLASSES], value)?.label;

describe("MORTALIDADE_MAP_CLASSES", () => {
  // Regressão: os limites provisórios (10 e 20) punham mais da metade dos
  // municípios numa classe diferente da do mapa de referência.
  it("paints the classes of the Drive QGIS", () => {
    expect(labelOf(0)).toBe("Baixo");
    expect(labelOf(18.99)).toBe("Baixo");
    expect(labelOf(20)).toBe("Médio");
    expect(labelOf(48.78)).toBe("Médio");
    expect(labelOf(49)).toBe("Médio");
    expect(labelOf(50.42)).toBe("Alto");
  });

  // Regressão: com o Médio até 50, como no Power BI, 1 a 5 municípios por ano
  // ficavam Médio onde o Drive diz Alto (Joca Marques-PI, 49,18, 2021).
  it("puts rates above 49 in Alto, like the Drive QGIS", () => {
    expect(labelOf(49.18)).toBe("Alto");
    expect(labelOf(50)).toBe("Alto");
  });

  // Regressão: com o corte do Power BI (19), 40 municípios do Nordeste em 2025
  // ficavam Médio; o QGIS do Drive e o texto do mapa os põem em Baixo.
  it("keeps rates up to 19.99 in Baixo, like the Drive QGIS", () => {
    expect(labelOf(19.01)).toBe("Baixo");
    expect(labelOf(19.99)).toBe("Baixo");
    expect(labelOf(19.991)).toBe("Médio");
  });

  it("paints the highest municipal rate of 2025", () => {
    expect(labelOf(111.11)).toBe("Alto");
  });
});
