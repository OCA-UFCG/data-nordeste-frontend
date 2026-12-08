import { describe, expect, it } from "vitest";
import {
  NivelDatabaseFake,
  NORDESTE_2022,
} from "@/features/panels/nivelInstrucao/nivelDatabaseFake";
import {
  emptyNivelEtapa,
  loadNivelEtapa,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";

describe("loadNivelEtapa", () => {
  it("reads the chosen level's column", async () => {
    const db = new NivelDatabaseFake();
    const etapa = await loadNivelEtapa(db.query, "medio", NORDESTE_2022);

    expect(db.callFor("SUM(medio) AS adultos").params).toEqual([2022]);
    expect(db.callFor("PARTITION BY cor_ou_raca").sql).toContain("SUM(medio)");
    expect(etapa.resumo?.adultos).toBe(4494747);
    expect(etapa.serie).toHaveLength(3);
  });

  it("does not pay for the Superior's areas of study", async () => {
    const db = new NivelDatabaseFake();

    await loadNivelEtapa(db.query, "fund", NORDESTE_2022);

    expect(db.ranQueryWith("area_formacao")).toBe(false);
  });
});

describe("emptyNivelEtapa", () => {
  it("keeps the filters and empties every card", () => {
    expect(emptyNivelEtapa(NORDESTE_2022)).toEqual({
      filters: NORDESTE_2022,
      ufs: [],
      municipios: [],
      resumo: null,
      serie: [],
      mapa: [],
      estados: [],
      corIdade: [],
    });
  });
});
