import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";

const labelOf = (value: number) =>
  classForValue([...MORTALIDADE_MAP_CLASSES], value)?.label;

describe("MORTALIDADE_MAP_CLASSES", () => {
  // Regressão: os limites provisórios (10 e 20) punham mais da metade dos
  // municípios numa classe diferente da do mapa de referência.
  it("paints the three classes of the map ⓘ", () => {
    expect(labelOf(0)).toBe("Baixa (< 20)");
    expect(labelOf(18.99)).toBe("Baixa (< 20)");
    expect(labelOf(20)).toBe("Média (≥ 20 - < 50)");
    expect(labelOf(48.78)).toBe("Média (≥ 20 - < 50)");
    expect(labelOf(50.42)).toBe("Alta (≥ 50)");
  });

  // Revisão de conteúdo (11/12/2026): 20 e 50 abrem a classe de cima, como
  // dizem o ⓘ e a legenda.
  it("opens the upper class exactly at 20 and at 50", () => {
    expect(labelOf(19.99)).toBe("Baixa (< 20)");
    expect(labelOf(20)).toBe("Média (≥ 20 - < 50)");
    expect(labelOf(49.99)).toBe("Média (≥ 20 - < 50)");
    expect(labelOf(50)).toBe("Alta (≥ 50)");
  });

  // Regressão da troca de 11/12/2026: com o Drive (Alto acima de 49), 1 a 5
  // municípios por ano entre 49 e 50 ficavam Alta (Joca Marques-PI, 49,18,
  // 2021) e contradiziam o "de 20 a menos de 50" do ⓘ.
  it("keeps rates between 49 and 50 in Média", () => {
    expect(labelOf(49.18)).toBe("Média (≥ 20 - < 50)");
  });

  // A taxa vem de uma divisão: 3 óbitos em 60 nascidos tem que dar Alta.
  it("puts a computed rate of exactly 50 in Alta", () => {
    expect(labelOf((3 * 1000) / 60)).toBe("Alta (≥ 50)");
    expect(labelOf((1 * 1000) / 50)).toBe("Média (≥ 20 - < 50)");
  });

  it("paints the highest municipal rate of 2025", () => {
    expect(labelOf(111.11)).toBe("Alta (≥ 50)");
  });
});
