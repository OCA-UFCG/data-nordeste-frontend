import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { BALANCA_MAP_CLASSES } from "@/features/panels/balanca/balancaMapClasses";

const labelOf = (value: number) =>
  classForValue([...BALANCA_MAP_CLASSES], value)?.label;

describe("BALANCA_MAP_CLASSES", () => {
  // Revisão de conteúdo (11/12/2026): as sete faixas da legenda pedida.
  it("names the seven ranges of the content review", () => {
    expect(BALANCA_MAP_CLASSES.map(({ label }) => label)).toEqual([
      "≤ $ 10 mil",
      "> $ 10 mil a ≤ $ 500 mil",
      "> $ 500 mil a ≤ $ 1 Mi",
      "> $ 1 Mi a ≤ $ 100 Mi",
      "> $ 100 Mi a ≤ $ 500 Mi",
      "> $ 500 Mi a ≤ $ 1 Bi",
      "> $ 1 Bi",
    ]);
  });

  // Regressão: município sem operação no mês vale US$ 0 e entra na 1ª faixa,
  // não em "Sem dado".
  it("puts US$ 0 in the first range", () => {
    expect(labelOf(0)).toBe("≤ $ 10 mil");
  });

  it("closes each range at its upper limit", () => {
    expect(labelOf(1e4)).toBe("≤ $ 10 mil");
    expect(labelOf(10_001)).toBe("> $ 10 mil a ≤ $ 500 mil");
    expect(labelOf(1e9)).toBe("> $ 500 Mi a ≤ $ 1 Bi");
  });

  // A Exportação parava em 15 Bi; a corrente de um município pode passar.
  it("has no ceiling on the last range", () => {
    expect(labelOf(2e10)).toBe("> $ 1 Bi");
  });
});
