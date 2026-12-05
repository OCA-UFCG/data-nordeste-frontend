import { describe, expect, it } from "vitest";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  buildCagedWhere,
  CAGED_MUNICIPIOS,
  CAGED_ROWS,
} from "@/features/panels/caged/cagedRows";

const NORDESTE: CagedFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

describe("buildCagedWhere", () => {
  it("filtra o mês pelo ano e pelo mês", () => {
    expect(
      buildCagedWhere(NORDESTE, {
        periodo: { kind: "mes" },
        byUf: true,
        byMunicipality: true,
      }),
    ).toEqual({
      sql: "nordeste = 'Sim' AND ano = $1 AND mes = $2",
      params: [2026, 8],
    });
  });

  it("deixa a UF de fora quando o card ignora o estado", () => {
    const where = buildCagedWhere(
      { ...NORDESTE, uf: ["PE"] },
      { periodo: { kind: "mes" }, byUf: false, byMunicipality: false },
    );

    expect(where.sql).not.toContain("sigla_uf");
    expect(where.params).toEqual([2026, 8]);
  });

  it("filtra o ano inteiro, com UF e município", () => {
    expect(
      buildCagedWhere(
        { ...NORDESTE, uf: ["PE"], mun: ["2611606"] },
        { periodo: { kind: "ano" }, byUf: true, byMunicipality: true },
      ),
    ).toEqual({
      sql: "nordeste = 'Sim' AND sigla_uf = $1 AND cd_mun = $2 AND ano = $3",
      params: ["PE", "2611606", 2026],
    });
  });

  it("filtra outro ano e mês (dezembro do ano anterior)", () => {
    const where = buildCagedWhere(NORDESTE, {
      periodo: { kind: "anoMes", ano: 2025, mes: 12 },
      byUf: true,
      byMunicipality: true,
    });

    expect(where.sql).toBe("nordeste = 'Sim' AND ano = $1 AND mes = $2");
    expect(where.params).toEqual([2025, 12]);
  });
});

describe("CAGED_ROWS", () => {
  it("lê a área da Sudene de ass_21, com dois s", () => {
    expect(CAGED_ROWS).toContain("ass_21 AS sudene");
    expect(CAGED_ROWS).not.toContain("aas_21");
    expect(CAGED_MUNICIPIOS).toContain("ass_21 AS sudene");
  });

  it("lê só a view agregada, com o município como texto", () => {
    expect(CAGED_ROWS).toContain("eco_caged.vw_caged_setor");
    expect(CAGED_ROWS).not.toContain("mvw_caged_20");
    expect(CAGED_ROWS).toContain("cd_mun::text AS cd_mun");
    expect(CAGED_MUNICIPIOS).toContain("cd_mun::text AS cd_mun");
  });
});
