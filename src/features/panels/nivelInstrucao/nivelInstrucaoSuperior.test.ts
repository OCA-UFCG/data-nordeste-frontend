import { describe, expect, it } from "vitest";
import {
  emptyNivelInstrucaoSuperior,
  loadNivelInstrucaoSuperior,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";

type RecordedQuery = { sql: string; params: unknown[] };

// Nordeste em 2022 no gamma (07/12/2026).
const RESUMO_NORDESTE = { adultos: "4494747", total: "34529135" };

class NivelSuperiorDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly resumo: object = RESUMO_NORDESTE) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  private rowsFor(sql: string): object[] {
    if (sql.includes("DISTINCT sigla_uf")) {
      return [{ sigla_uf: "BA", estado_uf: "Bahia" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2927408", municipio_uf: "Salvador (BA)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes("GROUP BY ano")) {
      return [
        { ano: 2000, adultos: "779993" },
        { ano: 2010, adultos: "2040531" },
        { ano: 2022, adultos: "4494747" },
      ];
    }
    if (sql.includes("GROUP BY cd_mun")) {
      return [
        {
          cd_mun: "2927408 ",
          sigla_uf: "BA",
          municipio_uf: "Salvador (BA)",
          pct: "21.4291",
        },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf"))
      return [{ sigla_uf: "BA ", pct: "12.04" }];

    return this.chartRowsFor(sql);
  }

  private chartRowsFor(sql: string): object[] {
    if (sql.includes("PARTITION BY cor_ou_raca")) {
      return [{ faixa: "25 a 29 anos", cor: "Parda", share: "14.65" }];
    }
    if (sql.includes("area_formacao AS area")) {
      return [{ area: "Negócios, administração e direito", total: "1321145" }];
    }

    return [this.resumo];
  }
}

const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;
const SALVADOR_2022 = { ...NORDESTE_2022, uf: ["BA"], mun: ["2927408"] };

describe("loadNivelInstrucaoSuperior", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new NivelSuperiorDatabaseFake();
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
    const db = new NivelSuperiorDatabaseFake({ adultos: null, total: null });
    const panel = await loadNivelInstrucaoSuperior(db.query, NORDESTE_2022);

    expect(panel.resumo).toBeNull();
  });

  it("filters the series by place but not by year", async () => {
    const db = new NivelSuperiorDatabaseFake();

    await loadNivelInstrucaoSuperior(db.query, SALVADOR_2022);

    const serie = db.callFor("GROUP BY ano");

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["BA", "2927408"]);
  });

  it("draws every municipality and state of the area on the map", async () => {
    const db = new NivelSuperiorDatabaseFake();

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
    const db = new NivelSuperiorDatabaseFake();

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
