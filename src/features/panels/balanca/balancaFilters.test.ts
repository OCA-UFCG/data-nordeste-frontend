import { describe, expect, it } from "vitest";
import {
  buildBalancaSearch,
  defaultBalancaFilters,
  isDefaultBalancaFilters,
  parseBalancaFilters,
} from "@/features/panels/balanca/balancaFilters";

const PERIODOS = {
  anos: [2026, 2025],
  meses: { 2026: [1, 8], 2025: [11, 12] },
};

describe("filtros da balança comercial", () => {
  it("abre no último mês com dado do ano mais recente", () => {
    expect(defaultBalancaFilters(PERIODOS)).toEqual({
      ano: 2026,
      area: "nordeste",
      mes: 8,
    });
  });

  it("lê ano e mês da URL e ignora seção e aba da exportação", () => {
    expect(
      parseBalancaFilters(
        { ano: "2025", mes: "11", secao: "V", visao: "mercado" },
        PERIODOS,
      ),
    ).toEqual({ ano: 2025, area: "nordeste", mes: 11 });
  });

  it("leva para a URL só o que difere do padrão", () => {
    expect(
      buildBalancaSearch({ ano: 2026, area: "nordeste", mes: 1 }, PERIODOS),
    ).toBe("?mes=1");
    expect(
      buildBalancaSearch({ ano: 2026, area: "nordeste", mes: 8 }, PERIODOS),
    ).toBe("");
  });

  it("sabe quando os filtros estão no padrão", () => {
    expect(
      isDefaultBalancaFilters(
        { ano: 2026, area: "nordeste", mes: 8 },
        PERIODOS,
      ),
    ).toBe(true);
    expect(
      isDefaultBalancaFilters(
        { ano: 2026, area: "nordeste", mes: 8, uf: ["CE"] },
        PERIODOS,
      ),
    ).toBe(false);
  });
});
