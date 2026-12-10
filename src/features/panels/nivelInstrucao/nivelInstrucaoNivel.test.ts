import { describe, expect, it } from "vitest";
import {
  loadNivelCorIdade,
  loadNivelEstados,
  loadNivelMapa,
  loadNivelResumo,
  loadNivelSerie,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoNivel";
import {
  NIVEL_RACA_VIEW,
  type NivelKey,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

type RecordedQuery = { sql: string; params: unknown[] };

// Banco de mentira: responde sempre as mesmas linhas e guarda cada consulta,
// para os testes lerem o SQL e os parâmetros que cada loader montou.
class NivelQueryDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly rows: object[] = []) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rows as Row[];
  };

  get lastCall(): RecordedQuery {
    const call = this.calls[this.calls.length - 1];

    if (!call) throw new Error("No query was run; expected one SQL call.");

    return call;
  }
}

const SALVADOR_2022: TerritorialFilters = {
  ano: 2022,
  area: "nordeste",
  uf: ["BA"],
  mun: ["2927408"],
};

describe("nivel column", () => {
  it("sums the column of the requested level", async () => {
    const db = new NivelQueryDatabaseFake([{ adultos: "1", total: "2" }]);

    await loadNivelResumo(db.query, "medio", SALVADOR_2022);

    expect(db.lastCall.sql).toContain("SUM(medio) AS adultos");
  });

  it("never writes the level value itself into the SQL", async () => {
    const db = new NivelQueryDatabaseFake();
    const injected = "sup) FROM x; DROP TABLE y; --" as NivelKey;

    await loadNivelSerie(db.query, injected, SALVADOR_2022);

    expect(db.lastCall.sql).not.toContain("DROP TABLE");
  });
});

describe("loadNivelResumo", () => {
  it("returns adults, total and share of the selection", async () => {
    const db = new NivelQueryDatabaseFake([
      { adultos: "4494747", total: "34529135" },
    ]);
    const resumo = await loadNivelResumo(db.query, "sup", SALVADOR_2022);

    expect(resumo?.adultos).toBe(4494747);
    expect(resumo?.pct).toBeCloseTo(13.02, 2);
  });

  it("returns null when the selection has no adults", async () => {
    const db = new NivelQueryDatabaseFake([{ adultos: "0", total: "0" }]);

    expect(await loadNivelResumo(db.query, "sup", SALVADOR_2022)).toBeNull();
  });
});

describe("loadNivelSerie", () => {
  it("filters by place but not by year", async () => {
    const db = new NivelQueryDatabaseFake([{ ano: 2000, adultos: "779993" }]);
    const serie = await loadNivelSerie(db.query, "sup", SALVADOR_2022);

    expect(serie).toEqual([{ ano: 2000, adultos: 779993 }]);
    expect(db.lastCall.sql).not.toMatch(/\bano = \$/);
    expect(db.lastCall.params).toEqual(["BA", "2927408"]);
  });
});

describe("map loaders", () => {
  it("ignore Estado and Município in the municipality map", async () => {
    const db = new NivelQueryDatabaseFake();

    await loadNivelMapa(db.query, "sup", SALVADOR_2022);

    expect(db.lastCall.params).toEqual([2022]);
  });

  it("ignore Estado and Município in the state hover", async () => {
    const db = new NivelQueryDatabaseFake([{ sigla_uf: "BA ", pct: "12.04" }]);
    const estados = await loadNivelEstados(db.query, "sup", SALVADOR_2022);

    expect(estados).toEqual([{ uf: "BA", pct: 12 }]);
    expect(db.lastCall.params).toEqual([2022]);
  });
});

describe("loadNivelCorIdade", () => {
  it("reads the by-race view and leaves out 'Sem declaração'", async () => {
    const db = new NivelQueryDatabaseFake([
      { faixa: "25 a 29 anos", cor: "Parda", share: "14.65" },
      { faixa: "25 a 29 anos", cor: "Sem declaração", share: "3.1" },
    ]);
    const grid = await loadNivelCorIdade(db.query, "sup", SALVADOR_2022);

    expect(db.lastCall.sql).toContain(NIVEL_RACA_VIEW);
    expect(db.lastCall.sql).toContain("PARTITION BY cor_ou_raca");
    expect(db.lastCall.sql).toContain("cor_ou_raca <> 'Sem declaração'");
    expect(grid[0].shares).toEqual([null, null, null, 14.65, null]);
  });
});
