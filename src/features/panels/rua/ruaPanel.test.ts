import { describe, expect, it } from "vitest";
import { emptyRuaPanel, loadRuaPanel } from "@/features/panels/rua/ruaPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Fragmentos que identificam cada consulta do painel.
const RESUMO = "SUM(centros_pop)";
const SERIE = "GROUP BY ano";
const RENDA = "SUM(baixa_renda)";
const RANKING = "OVER () AS total";
const MAPA = "pessoas IS NOT NULL";

// Nordeste em 2026 no banco (30/11/2026).
const RESUMO_NORDESTE = { pessoas: "57836", centros_pop: "69" };

const SERIE_NORDESTE = [
  {
    ano: 2022,
    pessoas: "28642",
    familias: "26928",
    familias_bolsa_familia: "23194",
    criancas: "1561",
    pcd: "515",
    idosos: "224",
  },
  {
    ano: 2026,
    pessoas: "57836",
    familias: "56266",
    familias_bolsa_familia: "44011",
    criancas: null,
    pcd: "1821",
    idosos: "546",
  },
];

const FORTALEZA = {
  cd_mun: "2304400",
  sigla_uf: "CE",
  municipio_uf: "Fortaleza (CE)",
  pessoas: "11966",
};

const SALVADOR = {
  cd_mun: "2927408",
  sigla_uf: "BA",
  municipio_uf: "Salvador (BA)",
  pessoas: "10450",
};

// Recorte sem nenhuma linha: toda consulta volta vazia.
class EmptyRuaDatabaseFake {
  readonly query = async <Row>(): Promise<Row[]> => [];
}

class RuaDatabaseFake {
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
      return [{ sigla_uf: "CE", estado_uf: "Ceará" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes(SERIE)) return SERIE_NORDESTE;
    if (sql.includes(RENDA)) {
      return [
        { acima_meio_salario: "4865", baixa_renda: "2135", pobreza: "49266" },
      ];
    }
    if (sql.includes(RANKING)) {
      return [FORTALEZA, SALVADOR].map((row) => ({ ...row, total: "57836" }));
    }
    if (sql.includes(MAPA)) return [{ ...FORTALEZA, cd_mun: "2304400 " }];
    if (sql.includes(RESUMO)) return [this.resumo];

    return [];
  }
}

const NORDESTE_2026 = { ano: 2026, area: "nordeste" } as const;

describe("loadRuaPanel", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new RuaDatabaseFake();
    const panel = await loadRuaPanel(db.query, NORDESTE_2026);

    expect(panel.resumo).toEqual({ pessoas: 57836, centrosPop: 69 });
    expect(panel.renda).toEqual([
      { faixa: "acimaMeioSalario", familias: 4865 },
      { faixa: "baixaRenda", familias: 2135 },
      { faixa: "pobreza", familias: 49266 },
    ]);
    expect(panel.ranking).toEqual({
      top: [
        { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", pessoas: 11966 },
        { cdMun: "2927408", uf: "BA", nome: "Salvador (BA)", pessoas: 10450 },
      ],
      total: 57836,
    });
    expect(panel.mapa).toEqual([
      { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", pessoas: 11966 },
    ]);
  });

  it("keeps a year without data apart from zero in the series", async () => {
    const db = new RuaDatabaseFake();
    const panel = await loadRuaPanel(db.query, NORDESTE_2026);

    expect(panel.serie[1]).toEqual({
      ano: 2026,
      pessoas: 57836,
      familias: 56266,
      familiasBolsaFamilia: 44011,
      criancas: null,
      pcd: 1821,
      idosos: 546,
    });
    expect(panel.serie[0].criancas).toBe(1561);
  });

  it("keeps a missing Centro POP count as null", async () => {
    const db = new RuaDatabaseFake({ pessoas: "28642", centros_pop: null });
    const panel = await loadRuaPanel(db.query, { ...NORDESTE_2026, ano: 2022 });

    expect(panel.resumo).toEqual({ pessoas: 28642, centrosPop: null });
  });

  // Regressão: Passira (PE) tem 0 gravado em todos os anos e caía no aviso
  // "não há dados" com o mapa sozinho em largura total.
  it("keeps a recorded zero as data", async () => {
    const zero = new RuaDatabaseFake({ pessoas: "0", centros_pop: "0" });
    const panel = await loadRuaPanel(zero.query, {
      ...NORDESTE_2026,
      uf: ["PE"],
      mun: ["2610509"],
    });

    expect(panel.resumo).toEqual({ pessoas: 0, centrosPop: 0 });
  });

  it("returns no summary when the selection has no rows", async () => {
    const missing = new RuaDatabaseFake({ pessoas: null, centros_pop: null });

    expect(
      (await loadRuaPanel(missing.query, NORDESTE_2026)).resumo,
    ).toBeNull();
  });

  it("never sums the zero-filled vw_pop view", async () => {
    const db = new RuaDatabaseFake();

    await loadRuaPanel(db.query, NORDESTE_2026);

    db.calls.forEach(({ sql }) => {
      expect(sql).not.toContain("vw_pop");
      expect(sql).toContain("LEFT JOIN dem_rua.dados_brutos_pop_rua");
      expect(sql).toContain("n.cd_mun = a.cd_mun / 10");
    });
  });

  it("filters the series by place but not by year", async () => {
    const db = new RuaDatabaseFake();

    await loadRuaPanel(db.query, { ...NORDESTE_2026, uf: ["CE"] });

    const serie = db.callFor(SERIE);

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["CE"]);
  });

  it("ranks the state's top 5 even when a municipality is chosen", async () => {
    const db = new RuaDatabaseFake();

    await loadRuaPanel(db.query, {
      ...NORDESTE_2026,
      uf: ["CE"],
      mun: ["2304400"],
    });

    const ranking = db.callFor(RANKING);

    expect(ranking.params).toEqual([2026, "CE"]);
    expect(ranking.sql).toContain("pessoas > 0");
    expect(ranking.sql).toContain("LIMIT 5");
    expect(db.callFor(RENDA).params).toEqual([2026, "CE", "2304400"]);
  });

  it("draws every municipality of the area on the map, whatever the filter", async () => {
    const db = new RuaDatabaseFake();

    await loadRuaPanel(db.query, {
      ...NORDESTE_2026,
      uf: ["CE"],
      mun: ["2304400"],
    });

    expect(db.callFor(MAPA).params).toEqual([2026]);
    expect(db.callFor(RESUMO).params).toEqual([2026, "CE", "2304400"]);
  });

  it("returns an empty ranking when nobody lives on the street", async () => {
    const db = new EmptyRuaDatabaseFake();
    const panel = await loadRuaPanel(db.query, NORDESTE_2026);

    expect(panel.ranking).toEqual({ top: [], total: 0 });
    expect(panel.renda.map(({ familias }) => familias)).toEqual([0, 0, 0]);
  });
});

describe("emptyRuaPanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyRuaPanel(NORDESTE_2026);

    expect(panel.filters).toEqual(NORDESTE_2026);
    expect(panel.resumo).toBeNull();
    expect(panel.serie).toEqual([]);
    expect(panel.ranking).toEqual({ top: [], total: 0 });
    expect(panel.mapa).toEqual([]);
  });
});
