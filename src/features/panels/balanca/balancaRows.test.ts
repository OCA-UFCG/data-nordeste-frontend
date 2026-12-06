import { describe, expect, it } from "vitest";
import { buildBalancaWhere } from "@/features/panels/balanca/balancaRows";

const FILTERS = {
  ano: 2026,
  area: "nordeste" as const,
  mes: 8,
  uf: ["CE"],
  mun: ["2304400"],
};

describe("buildBalancaWhere", () => {
  it("recorta o mês pelo AAAAMM do índice, com UF e município", () => {
    expect(
      buildBalancaWhere(FILTERS, { periodo: "mes", byPlace: true }),
    ).toEqual({
      sql: "nordeste = 'Sim' AND sigla_uf = $1 AND cd_mun = $2 AND ano_mes = $3",
      params: ["CE", "2304400", 202608],
    });
  });

  it("recorta o ano inteiro para a série mensal", () => {
    expect(
      buildBalancaWhere(FILTERS, { periodo: "ano", byPlace: true }).sql,
    ).toContain("ano = $3");
  });

  it("todos os anos e sem lugar: só a área", () => {
    expect(
      buildBalancaWhere(FILTERS, { periodo: "todos", byPlace: false }),
    ).toEqual({ sql: "nordeste = 'Sim'", params: [] });
  });
});
