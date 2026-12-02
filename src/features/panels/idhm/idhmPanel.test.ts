import { describe, expect, it } from "vitest";
import {
  emptyIdhmPanel,
  IDHM_YEAR_RANGE,
  loadIdhmPanel,
} from "@/features/panels/idhm/idhmPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";

type RecordedQuery = { sql: string; params: unknown[] };

// Recife em 2010 no datane (01/12/2026), os mesmos números do protótipo.
const RECIFE_2010 = {
  idhm: "0.772",
  educacao: "0.698",
  longevidade: "0.825",
  renda: "0.798",
  gini: "0.68",
  rendaPerCapita: "1144.26",
};

const UFS = [
  { sigla_uf: "CE", estado_uf: "Ceará" },
  { sigla_uf: "MG", estado_uf: "Minas Gerais" },
  { sigla_uf: "PE", estado_uf: "Pernambuco" },
];

const MUNICIPIOS: Record<string, object[]> = {
  CE: [
    { cd_mun: "2300101", municipio_uf: "Abaiara (CE)" },
    { cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" },
  ],
  MG: [{ cd_mun: "3100401", municipio_uf: "Águas Vermelhas (MG)" }],
  PE: [
    { cd_mun: "2600054", municipio_uf: "Abreu e Lima (PE)" },
    { cd_mun: "2611606", municipio_uf: "Recife (PE)" },
  ],
};

class IdhmDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql, params) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  private rowsFor(sql: string, params: unknown[]): object[] {
    if (sql.includes("DISTINCT sigla_uf")) return UFS;
    if (sql.includes("municipio_uf FROM")) {
      return MUNICIPIOS[String(params[1])] ?? [];
    }
    if (sql.includes('AS "rendaPerCapita"')) return [RECIFE_2010];
    if (sql.includes("SELECT ano, idhm")) {
      return [
        { ano: 1991, idhm: "0.576" },
        { ano: 2000, idhm: "0.66" },
        { ano: 2010, idhm: "0.772" },
      ];
    }
    if (sql.includes("SELECT cd_mun, idhm")) {
      return [{ cd_mun: "2611606", idhm: "0.772" }];
    }

    return [];
  }
}

const DEFAULTS = defaultTerritorialFilters(IDHM_YEAR_RANGE);

describe("loadIdhmPanel", () => {
  it("opens on Recife in the last census of the Sudene area", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, DEFAULTS);

    expect(panel.filters).toEqual({
      ano: 2010,
      area: "sudene",
      uf: ["PE"],
      mun: ["2611606"],
    });
  });

  it("turns the database rows into numbers for the cards", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, DEFAULTS);

    expect(panel.indicadores).toEqual({
      idhm: 0.772,
      educacao: 0.698,
      longevidade: 0.825,
      renda: 0.798,
      gini: 0.68,
      rendaPerCapita: 1144.26,
    });
    expect(panel.serie).toEqual([
      { ano: 1991, idhm: 0.576 },
      { ano: 2000, idhm: 0.66 },
      { ano: 2010, idhm: 0.772 },
    ]);
    expect(panel.mapa).toEqual([{ cdMun: "2611606", idhm: 0.772 }]);
  });

  it("filters the numbers by municipality and year, the series only by municipality", async () => {
    const db = new IdhmDatabaseFake();

    await loadIdhmPanel(db.query, { ...DEFAULTS, ano: 2000 });

    expect(db.callFor('AS "rendaPerCapita"').params).toEqual([
      2000,
      "PE",
      "2611606",
    ]);
    expect(db.callFor("SELECT ano, idhm").params).toEqual(["PE", "2611606"]);
    expect(db.callFor("SELECT ano, idhm").sql).toContain("sudene = 'Sim'");
  });

  it("maps every municipality of the area in the chosen census", async () => {
    const db = new IdhmDatabaseFake();

    await loadIdhmPanel(db.query, { ...DEFAULTS, ano: 1991 });

    expect(db.callFor("SELECT cd_mun, idhm").params).toEqual([1991]);
  });

  it("picks the state capital when only the state is asked for", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, { ...DEFAULTS, uf: ["CE"] });

    expect(panel.filters.mun).toEqual(["2304400"]);
  });

  it("picks the first municipality where the capital is outside the area", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, { ...DEFAULTS, uf: ["MG"] });

    expect(panel.filters.mun).toEqual(["3100401"]);
  });

  it("reads the state from a municipality-only link", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, {
      ...DEFAULTS,
      mun: ["2304400"],
    });

    expect(panel.filters).toMatchObject({ uf: ["CE"], mun: ["2304400"] });
  });

  it("falls back to Recife when the state is outside the area", async () => {
    const db = new IdhmDatabaseFake();
    const panel = await loadIdhmPanel(db.query, { ...DEFAULTS, uf: ["SP"] });

    expect(panel.filters).toMatchObject({ uf: ["PE"], mun: ["2611606"] });
  });
});

describe("emptyIdhmPanel", () => {
  it("keeps the filters and has nothing to show", () => {
    expect(emptyIdhmPanel(DEFAULTS)).toEqual({
      filters: DEFAULTS,
      ufs: [],
      municipios: [],
      indicadores: null,
      serie: [],
      mapa: [],
    });
  });
});
