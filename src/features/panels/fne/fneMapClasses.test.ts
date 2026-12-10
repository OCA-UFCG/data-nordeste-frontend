import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { FNE_MAP_CLASSES } from "@/features/panels/fne/fneMapClasses";

const labelOf = (visao: "quantidade" | "valor", value: number) =>
  classForValue([...FNE_MAP_CLASSES[visao]], value)?.label;

describe("FNE_MAP_CLASSES", () => {
  it("separa quem não teve contratação da faixa de 1 a 300", () => {
    expect(labelOf("quantidade", 0)).toBe("Sem contratações");
    expect(labelOf("quantidade", 1)).toBe("1 a 300");
    expect(labelOf("quantidade", 300)).toBe("1 a 300");
    expect(labelOf("quantidade", 301)).toBe("301 a 600");
    expect(labelOf("quantidade", 1500)).toBe("901 a 1.500");
    expect(labelOf("quantidade", 49503)).toBe("Mais de 1.500");
  });

  it("usa os cortes do qgz no valor", () => {
    expect(labelOf("valor", 0)).toBe("Sem contratações");
    expect(labelOf("valor", 3400)).toBe("Até R$ 5 mi");
    expect(labelOf("valor", 5e6)).toBe("Até R$ 5 mi");
    expect(labelOf("valor", 5e6 + 1)).toBe("R$ 5 a 50 mi");
    expect(labelOf("valor", 3.5e8)).toBe("R$ 200 a 350 mi");
    expect(labelOf("valor", 1129843739.71)).toBe("Mais de R$ 350 mi");
  });

  it("pinta a 1ª faixa de verde, como o Figma", () => {
    expect(FNE_MAP_CLASSES.quantidade[1].color).toBe("#00BD47");
    expect(FNE_MAP_CLASSES.valor[1].color).toBe("#00BD47");
  });
});
