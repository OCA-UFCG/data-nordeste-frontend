import { describe, expect, it } from "vitest";
import { classForValue } from "@/features/panelMap/qgisPaint";
import { BALANCA_MAP_CLASSES } from "@/features/panels/balanca/balancaMapClasses";

const labelOf = (value: number) =>
  classForValue([...BALANCA_MAP_CLASSES], value)?.label;

describe("BALANCA_MAP_CLASSES", () => {
  // Revisão de conteúdo (11/12/2026): as sete faixas da legenda pedida.
  it("names the seven ranges of the content review", () => {
    expect(BALANCA_MAP_CLASSES.map(({ label }) => label)).toEqual([
      "≤ US$ 10 mil",
      "> US$ 10 mil a ≤ US$ 500 mil",
      "> US$ 500 mil a ≤ US$ 1 Mi",
      "> US$ 1 Mi a ≤ US$ 100 Mi",
      "> US$ 100 Mi a ≤ US$ 500 Mi",
      "> US$ 500 Mi a ≤ US$ 1 Bi",
      "> US$ 1 Bi",
    ]);
  });

  // Regressão: município sem operação no mês vale US$ 0 e entra na 1ª faixa,
  // não em "Sem dado".
  it("puts US$ 0 in the first range", () => {
    expect(labelOf(0)).toBe("≤ US$ 10 mil");
  });

  it("closes each range at its upper limit", () => {
    expect(labelOf(1e4)).toBe("≤ US$ 10 mil");
    expect(labelOf(10_001)).toBe("> US$ 10 mil a ≤ US$ 500 mil");
    expect(labelOf(1e9)).toBe("> US$ 500 Mi a ≤ US$ 1 Bi");
  });

  // A Exportação parava em 15 Bi; a corrente de um município pode passar.
  it("has no ceiling on the last range", () => {
    expect(labelOf(2e10)).toBe("> US$ 1 Bi");
  });
});
