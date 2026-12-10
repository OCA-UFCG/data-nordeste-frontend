import { describe, expect, it } from "vitest";
import {
  ADULTOS_SQL,
  AREA_VIEW,
  NIVEL_RACA_VIEW,
  NIVEL_SUMS,
  NIVEL_VIEW,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

describe("NIVEL_VIEW", () => {
  // Regressão: em 2000 a view traz a mesma população duas vezes (por sexo e
  // por cor ou raça), e somar tudo dobrava o superior completo do Nordeste.
  it("keeps only the by-sex table so 2000 is not counted twice", () => {
    expect(NIVEL_VIEW).toContain("WHERE sexo IS NOT NULL");
    expect(NIVEL_RACA_VIEW).toContain("WHERE cor_ou_raca IS NOT NULL");
  });

  it("renames the columns to what buildTerritorialWhere expects", () => {
    expect(NIVEL_VIEW).toContain("cd_mun::text AS cd_mun");
    expect(NIVEL_VIEW).toContain("nm_mun AS municipio_uf");
    expect(NIVEL_VIEW).toContain("caat_25 AS caatinga");
    expect(NIVEL_VIEW).toContain("superior_completo AS sup");
    expect(AREA_VIEW).toContain("aas_21 AS sudene");
  });
});

describe("ADULTOS_SQL and NIVEL_SUMS", () => {
  it("adds the four levels and sums each one", () => {
    expect(ADULTOS_SQL).toBe("sem + fund + medio + sup");
    expect(NIVEL_SUMS).toBe(
      "SUM(sem) AS sem, SUM(fund) AS fund, SUM(medio) AS medio, SUM(sup) AS sup",
    );
  });
});
