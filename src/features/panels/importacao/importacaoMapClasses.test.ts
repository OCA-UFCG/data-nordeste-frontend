import { describe, expect, it } from "vitest";
import { IMPORTACAO_MAP_CLASSES } from "@/features/panels/importacao/importacaoMapClasses";

describe("IMPORTACAO_MAP_CLASSES", () => {
  it("tem as sete faixas do Doc, da menor para a maior", () => {
    expect(IMPORTACAO_MAP_CLASSES.map((item) => item.label)).toEqual([
      "≤ $ 10 mil",
      "> $ 10 mil a ≤ $ 500 mil",
      "> $ 500 mil a ≤ $ 1 Mi",
      "> $ 1 Mi a ≤ $ 100 Mi",
      "> $ 100 Mi a ≤ $ 500 Mi",
      "> $ 500 Mi a ≤ $ 1 Bi",
      "> $ 1 Bi",
    ]);
  });

  it("deixa a última faixa aberta: acima de 15 Bi não fica sem cor", () => {
    const ultima = IMPORTACAO_MAP_CLASSES.at(-1);

    expect(ultima?.lower).toBe(1e9);
    expect(ultima?.upper).toBeGreaterThan(1e12);
  });
});
