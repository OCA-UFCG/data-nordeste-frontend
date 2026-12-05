import { describe, expect, it } from "vitest";
import {
  buildCagedSearch,
  CAGED_FALLBACK_PERIODOS,
  defaultCagedFilters,
  isDefaultCagedFilters,
  parseCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";

// Como no gamma em 03/12/2026: 2025 inteiro e 2026 até agosto.
const PERIODOS: PeriodosMensais = CAGED_FALLBACK_PERIODOS;

describe("parseCagedFilters", () => {
  it("abre em Nordeste, no último mês com dado do ano mais recente", () => {
    expect(parseCagedFilters({}, PERIODOS)).toEqual({
      ano: 2026,
      area: "nordeste",
      mes: 8,
      visao: "geral",
    });
  });

  it("troca mês inválido pelo último com dado", () => {
    expect(parseCagedFilters({ mes: "13" }, PERIODOS).mes).toBe(8);
    expect(parseCagedFilters({ mes: "abc" }, PERIODOS).mes).toBe(8);
  });

  it("lê ano e mês que existem", () => {
    const filters = parseCagedFilters({ ano: "2025", mes: "12" }, PERIODOS);

    expect(filters.ano).toBe(2025);
    expect(filters.mes).toBe(12);
  });

  it("troca ano fora dos períodos pelo mais recente", () => {
    expect(parseCagedFilters({ ano: "1999" }, PERIODOS).ano).toBe(2026);
  });

  it("lê a aba e ignora a desconhecida", () => {
    expect(parseCagedFilters({ visao: "xyz" }, PERIODOS).visao).toBe("geral");
    expect(parseCagedFilters({ visao: "setor" }, PERIODOS).visao).toBe("setor");
  });
});

describe("buildCagedSearch", () => {
  it("deixa a URL vazia no padrão", () => {
    expect(buildCagedSearch(defaultCagedFilters(PERIODOS), PERIODOS)).toBe("");
  });

  it("leva o mês e a aba que diferem do padrão", () => {
    expect(
      buildCagedSearch(
        { ...defaultCagedFilters(PERIODOS), mes: 3, visao: "demografia" },
        PERIODOS,
      ),
    ).toBe("?mes=3&visao=demografia");
  });

  it("devolve à URL os filtros que o parse lê", () => {
    const filters = {
      ano: 2025,
      area: "semiarido" as const,
      uf: ["PE"],
      mes: 12,
      visao: "setor" as const,
    };
    const params = Object.fromEntries(
      new URLSearchParams(buildCagedSearch(filters, PERIODOS)),
    );

    expect(parseCagedFilters(params, PERIODOS)).toEqual(filters);
  });
});

describe("isDefaultCagedFilters", () => {
  it("não conta a aba: Limpar filtros a mantém", () => {
    const padrao = defaultCagedFilters(PERIODOS);

    expect(isDefaultCagedFilters({ ...padrao, visao: "setor" }, PERIODOS)).toBe(
      true,
    );
    expect(isDefaultCagedFilters({ ...padrao, mes: 7 }, PERIODOS)).toBe(false);
    expect(isDefaultCagedFilters({ ...padrao, uf: ["PE"] }, PERIODOS)).toBe(
      false,
    );
  });
});
