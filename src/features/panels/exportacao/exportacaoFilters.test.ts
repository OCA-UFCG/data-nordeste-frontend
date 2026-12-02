import { describe, expect, it } from "vitest";
import {
  buildExportacaoSearch,
  defaultExportacaoFilters,
  describeMesAno,
  EXPORTACAO_FALLBACK_PERIODOS,
  type ExportacaoPeriodos,
  isDefaultExportacaoFilters,
  mesesDoAno,
  mesLabel,
  parseExportacaoFilters,
} from "@/features/panels/exportacao/exportacaoFilters";

// Como no gamma em 02/12/2026: 2026 só até agosto.
const PERIODOS: ExportacaoPeriodos = {
  anos: [2026, 2025, 2010],
  meses: {
    2026: [1, 2, 3, 4, 5, 6, 7, 8],
    2025: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    2010: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
};

describe("defaultExportacaoFilters", () => {
  it("abre no último mês com dado do ano mais recente, como o Power BI", () => {
    expect(defaultExportacaoFilters(PERIODOS)).toEqual({
      ano: 2026,
      area: "nordeste",
      mes: 8,
      visao: "geral",
    });
  });

  it("sem os meses do banco, usa dezembro", () => {
    expect(defaultExportacaoFilters(EXPORTACAO_FALLBACK_PERIODOS).mes).toBe(12);
  });
});

describe("parseExportacaoFilters", () => {
  it("lê mês, seção e aba da URL", () => {
    expect(
      parseExportacaoFilters(
        { ano: "2025", mes: "3", secao: "xv", visao: "produto" },
        PERIODOS,
      ),
    ).toEqual({
      ano: 2025,
      area: "nordeste",
      mes: 3,
      secao: "XV",
      visao: "produto",
    });
  });

  it("troca o mês que o ano não tem pelo último com dado", () => {
    expect(parseExportacaoFilters({ mes: "10" }, PERIODOS).mes).toBe(8);
  });

  it("ignora seção que não é número romano e aba desconhecida", () => {
    const filters = parseExportacaoFilters(
      { secao: "1; DROP", visao: "outra" },
      PERIODOS,
    );

    expect(filters.secao).toBeUndefined();
    expect(filters.visao).toBe("geral");
  });
});

describe("buildExportacaoSearch", () => {
  it("deixa a URL vazia no padrão", () => {
    expect(
      buildExportacaoSearch(defaultExportacaoFilters(PERIODOS), PERIODOS),
    ).toBe("");
  });

  it("leva o mês de outro ano mesmo quando é o último dele", () => {
    expect(
      buildExportacaoSearch(
        { ano: 2025, area: "nordeste", mes: 8, visao: "geral" },
        PERIODOS,
      ),
    ).toBe("?ano=2025&mes=8");
  });

  it("leva a seção e a aba", () => {
    expect(
      buildExportacaoSearch(
        { ano: 2026, area: "nordeste", mes: 8, secao: "V", visao: "mercado" },
        PERIODOS,
      ),
    ).toBe("?secao=V&visao=mercado");
  });

  it("devolve à URL os filtros que o parse lê", () => {
    const filters = {
      ano: 2010,
      area: "semiarido" as const,
      uf: ["CE"],
      mes: 4,
      secao: "II",
      visao: "produto" as const,
    };
    const search = buildExportacaoSearch(filters, PERIODOS);
    const params = Object.fromEntries(new URLSearchParams(search));

    expect(parseExportacaoFilters(params, PERIODOS)).toEqual(filters);
  });
});

describe("isDefaultExportacaoFilters", () => {
  it("não conta a aba, mas conta a seção", () => {
    const padrao = defaultExportacaoFilters(PERIODOS);

    expect(
      isDefaultExportacaoFilters({ ...padrao, visao: "produto" }, PERIODOS),
    ).toBe(true);
    expect(
      isDefaultExportacaoFilters({ ...padrao, secao: "V" }, PERIODOS),
    ).toBe(false);
  });
});

describe("textos do mês", () => {
  it("escreve o mês como no Figma", () => {
    expect(describeMesAno(10, 2026)).toBe("outubro de 2026");
    expect(mesLabel(3)).toBe("Março");
    expect(mesesDoAno(PERIODOS, 2026)).toHaveLength(8);
  });
});
