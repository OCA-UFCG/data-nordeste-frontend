import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import {
  COMEX_MAP_CLASSES,
  EXPORTACAO_MAP_CLASSES,
} from "@/features/panels/exportacao/exportacaoMapClasses";

const labelOf = (value: number) =>
  classForValue([...EXPORTACAO_MAP_CLASSES], value)?.label;

describe("EXPORTACAO_MAP_CLASSES", () => {
  it("usa os rótulos pedidos pela equipe de conteúdo (12/2026)", () => {
    expect(EXPORTACAO_MAP_CLASSES.map((item) => item.label)).toEqual([
      "≤ $ 10 mil",
      "> $ 10 mil a ≤ $ 500 mil",
      "> $ 500 mil a ≤ $ 1 Mi",
      "> $ 1 Mi a ≤ $ 100 Mi",
      "> $ 100 Mi a ≤ $ 500 Mi",
      "> $ 500 Mi a ≤ $ 1 Bi",
      "> $ 1 Bi",
    ]);
  });

  it("põe o zero na primeira faixa e cada limite na faixa de baixo", () => {
    expect(labelOf(0)).toBe("≤ $ 10 mil");
    expect(labelOf(1e4)).toBe("≤ $ 10 mil");
    expect(labelOf(1e4 + 1)).toBe("> $ 10 mil a ≤ $ 500 mil");
    expect(labelOf(1e9)).toBe("> $ 500 Mi a ≤ $ 1 Bi");
  });

  // "> $ 1 Bi" não tem teto: antes a faixa parava em 15 Bi e o valor acima
  // dela ficava sem cor ("Sem dado").
  it("pinta valores acima de 15 Bi na última faixa", () => {
    expect(labelOf(2e10)).toBe("> $ 1 Bi");
  });

  it("mantém as faixas e as cores das classes do comércio exterior", () => {
    expect(
      EXPORTACAO_MAP_CLASSES.map(({ lower, color }) => [lower, color]),
    ).toEqual(COMEX_MAP_CLASSES.map(({ lower, color }) => [lower, color]));
  });
});
