import { describe, expect, it } from "vitest";
import {
  emptyNivelInstrucaoSuperior,
  loadNivelInstrucaoSuperior,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import {
  NivelDatabaseFake,
  NORDESTE_2022,
  SALVADOR_2022,
} from "@/features/panels/nivelInstrucao/nivelDatabaseFake";

describe("loadNivelInstrucaoSuperior", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new NivelDatabaseFake();
    const panel = await loadNivelInstrucaoSuperior(db.query, NORDESTE_2022);

    expect(panel.resumo?.adultos).toBe(4494747);
    expect(panel.resumo?.total).toBe(34529135);
    expect(panel.resumo?.pct).toBeCloseTo(13.02, 2);
    expect(panel.serie[0]).toEqual({ ano: 2000, adultos: 779993 });
    expect(panel.mapa).toEqual([
      { cdMun: "2927408", uf: "BA", nome: "Salvador (BA)", pct: 21.4 },
    ]);
    expect(panel.estados).toEqual([{ uf: "BA", pct: 12 }]);
    expect(panel.corIdade[0].shares).toEqual([null, null, null, 14.65, null]);
    expect(panel.areas).toEqual([
      { area: "Negócios, administração e direito", total: 1321145 },
    ]);
  });

  it("returns no summary when the selection has no adults", async () => {
    const db = new NivelDatabaseFake({ adultos: null, total: null });
    const panel = await loadNivelInstrucaoSuperior(db.query, NORDESTE_2022);

    expect(panel.resumo).toBeNull();
  });

  it("filters the series by place but not by year", async () => {
    const db = new NivelDatabaseFake();

    await loadNivelInstrucaoSuperior(db.query, SALVADOR_2022);

    const serie = db.callFor("GROUP BY ano");

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["BA", "2927408"]);
  });

  it("draws every municipality and state of the area on the map", async () => {
    const db = new NivelDatabaseFake();

    await loadNivelInstrucaoSuperior(db.query, SALVADOR_2022);

    expect(db.callFor("GROUP BY cd_mun").params).toEqual([2022]);
    expect(db.callFor("GROUP BY sigla_uf").params).toEqual([2022]);
    expect(db.callFor("area_formacao AS area").params).toEqual([
      2022,
      "BA",
      "2927408",
    ]);
  });

  it("reads the race chart from the by-race table, without 'Sem declaração'", async () => {
    const db = new NivelDatabaseFake();

    await loadNivelInstrucaoSuperior(db.query, NORDESTE_2022);

    const corIdade = db.callFor("PARTITION BY cor_ou_raca");

    expect(corIdade.sql).toContain("cor_ou_raca IS NOT NULL");
    expect(corIdade.sql).toContain("cor_ou_raca <> 'Sem declaração'");
    expect(corIdade.sql).toContain("SUM(sup)");
  });
});

describe("emptyNivelInstrucaoSuperior", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyNivelInstrucaoSuperior(NORDESTE_2022);

    expect(panel.filters).toEqual(NORDESTE_2022);
    expect(panel.resumo).toBeNull();
    expect(panel.areas).toEqual([]);
  });
});
