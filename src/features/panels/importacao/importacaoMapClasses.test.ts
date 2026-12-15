import { describe, expect, it } from "vitest";
import { IMPORTACAO_MAP_CLASSES } from "@/features/panels/importacao/importacaoMapClasses";

describe("IMPORTACAO_MAP_CLASSES", () => {
  it("tem as sete faixas do Doc, da menor para a maior", () => {
    expect(IMPORTACAO_MAP_CLASSES.map((item) => item.label)).toEqual([
      "≤ US$ 10 mil",
      "> US$ 10 mil a ≤ US$ 500 mil",
      "> US$ 500 mil a ≤ US$ 1 Mi",
      "> US$ 1 Mi a ≤ US$ 100 Mi",
      "> US$ 100 Mi a ≤ US$ 500 Mi",
      "> US$ 500 Mi a ≤ US$ 1 Bi",
      "> US$ 1 Bi",
    ]);
  });

  it("deixa a última faixa aberta: acima de 15 Bi não fica sem cor", () => {
    const ultima = IMPORTACAO_MAP_CLASSES.at(-1);

    expect(ultima?.lower).toBe(1e9);
    expect(ultima?.upper).toBeGreaterThan(1e12);
  });
});
