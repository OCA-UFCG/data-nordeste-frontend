import { describe, expect, it } from "vitest";
import {
  describeAnosDaSerie,
  mesParcial,
  pontosAnuais,
  pontosMensais,
} from "@/features/panels/balanca/balancaPeriodos";
import { describeMesesDoAno } from "@/features/panels/exportacao/exportacaoFilters";

const PERIODOS = {
  anos: [2026, 2025, 2020, 2010],
  meses: {
    2026: [1, 2, 3, 4, 5, 6, 7, 8],
    2025: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
};

describe("períodos da balança", () => {
  it("descreve os meses da série mensal", () => {
    expect(describeMesesDoAno([1, 2, 8], 2026)).toBe(
      "janeiro a agosto de 2026",
    );
    expect(describeMesesDoAno([8], 2026)).toBe("agosto de 2026");
    expect(describeMesesDoAno([], 2026)).toBe("2026");
  });

  it("descreve os anos com o último incompleto, como no protótipo", () => {
    expect(describeAnosDaSerie([2010, 2020, 2025, 2026], PERIODOS)).toBe(
      "2010, 2020 e 2025 a 2026 (2026 até agosto)",
    );
  });

  it("não marca o ano fechado", () => {
    expect(describeAnosDaSerie([2010, 2024, 2025], PERIODOS)).toBe(
      "2010 e 2024 a 2025",
    );
    expect(mesParcial(PERIODOS, 2025)).toBeNull();
    expect(mesParcial(PERIODOS, 2026)).toBe(8);
  });
});

describe("pontos das séries", () => {
  it("nomeia os meses no eixo e no tooltip", () => {
    expect(
      pontosMensais([{ mes: 8, exportacao: 3, importacao: 2 }], 2026),
    ).toEqual([
      {
        exportacao: 3,
        importacao: 2,
        label: "Ago",
        shortLabel: "Ago",
        title: "agosto de 2026",
      },
    ]);
  });

  it("marca o ano incompleto no tooltip", () => {
    const [ponto] = pontosAnuais(
      [{ ano: 2026, exportacao: 3, importacao: 2 }],
      PERIODOS,
    );

    expect(ponto.shortLabel).toBe("’26");
    expect(ponto.title).toBe("2026 (até agosto)");
  });
});
