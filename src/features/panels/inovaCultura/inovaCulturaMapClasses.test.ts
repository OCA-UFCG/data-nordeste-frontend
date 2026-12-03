import { describe, expect, it } from "vitest";
import {
  classeInova,
  INOVA_FILL_ESCURO,
  INOVA_INSCRITOS_CLASSES,
  INOVA_SELECIONADOS_CLASSES,
  legendaInova,
} from "@/features/panels/inovaCultura/inovaCulturaMapClasses";

describe("classeInova", () => {
  it("põe o valor na primeira faixa cujo máximo o alcança", () => {
    expect(classeInova(INOVA_INSCRITOS_CLASSES, 5).label).toBe("1 a 5");
    expect(classeInova(INOVA_INSCRITOS_CLASSES, 6).label).toBe("6 a 10");
  });

  it("dá a cor 'Nenhum' ao zero", () => {
    expect(classeInova(INOVA_SELECIONADOS_CLASSES, 0).color).toBe("#FBF5F1");
  });

  it("cai na faixa aberta para valores grandes", () => {
    expect(classeInova(INOVA_INSCRITOS_CLASSES, 52).label).toBe("Mais de 50");
  });
});

describe("legendaInova", () => {
  it("omite 'Nenhum' quando nenhum valor é zero", () => {
    const labels = legendaInova(INOVA_SELECIONADOS_CLASSES, [1, 2]).map(
      ({ label }) => label,
    );

    expect(labels).toEqual(["1", "2", "3 ou mais"]);
  });

  it("mantém 'Nenhum' quando algum valor é zero", () => {
    expect(legendaInova(INOVA_SELECIONADOS_CLASSES, [0, 2])).toHaveLength(4);
  });
});

describe("INOVA_FILL_ESCURO", () => {
  it("marca as faixas escuras que pedem rótulo branco", () => {
    expect(INOVA_FILL_ESCURO.has("#512522")).toBe(true);
    expect(INOVA_FILL_ESCURO.has("#EBCDBD")).toBe(false);
  });
});
