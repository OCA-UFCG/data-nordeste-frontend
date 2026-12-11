import { describe, expect, it } from "vitest";
import {
  ARIDEZ_SOURCE,
  ARIDEZ_YEAR_RANGE,
  emptyAridezPanel,
  loadAridezPanel,
} from "@/features/panels/aridez/aridezPanel";

type RecordedQuery = { sql: string; params: unknown[] };

const classRow = (semiarido: string, umido: string) => ({
  arido: "0",
  semiarido,
  subumido: "0",
  umido,
});

// Responde pelo trecho do SQL, como o PibDatabaseFake.
class AridezDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly years = [2021, 1991]) {}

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
      return [{ sigla_uf: "PE", estado_uf: "Pernambuco" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2611101", municipio_uf: "Petrolina (PE)" }];
    }
    if (sql.includes("territorios")) {
      return [{ area: "98049.272", municipios: "184", pab: "149" }];
    }
    if (sql.includes("GROUP BY ano")) {
      return this.years.map((ano) => ({
        ano,
        ...classRow(ano === 2021 ? "800" : "700", "200"),
      }));
    }
    if (sql.includes("GROUP BY cd_mun")) {
      return [
        {
          cd_mun: "2611101",
          sigla_uf: "PE",
          municipio_uf: "Petrolina (PE)",
          territorio: "4600",
          ...classRow("4560", "0"),
        },
        {
          cd_mun: "2611606",
          sigla_uf: "PE",
          municipio_uf: "Recife (PE)",
          territorio: "218",
          ...classRow("0", "0"),
        },
      ];
    }

    return [];
  }
}

describe("loadAridezPanel", () => {
  it("reads every query from the SEDES matview, one source only", async () => {
    const db = new AridezDatabaseFake();

    await loadAridezPanel(db.query, {
      ano: 2025,
      area: "nordeste",
      uf: ["PE"],
    });

    expect(db.calls.length).toBeGreaterThan(0);
    for (const { sql } of db.calls) {
      expect(sql).toContain("FROM meio_aridez.mv_aridez_sedes");
      expect(sql).toContain(`WHERE fonte = '${ARIDEZ_SOURCE}'`);
      expect(sql).not.toContain("vw_aridez");
    }
  });

  it("offers the latest SEDES year as the default", () => {
    expect(ARIDEZ_YEAR_RANGE.last).toBe(2025);
    expect(ARIDEZ_YEAR_RANGE.available?.[0]).toBe(2025);
  });

  it("loads the chosen and the 1991 areas in one query", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(panel.areas?.semiarido).toBe(800);
    expect(panel.baseAreas?.semiarido).toBe(700);
    expect(db.callFor("GROUP BY ano").params.at(-1)).toEqual([2021, 1991]);
  });

  // Feedback dos painéis (10/12/2026): os gráficos mostram o "Sem dados".
  it("takes the unclassified area of each municipality as Sem dados", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(db.callFor("GROUP BY cd_mun").sql).toContain(
      "MAX(territorio) AS territorio",
    );
    expect(panel.porMunicipio[0].semDados).toBe(40);
    expect(panel.semDados).toBe(40);
  });

  it("sums the territory once per municipality and counts the PAB ones", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
      uf: ["PE"],
    });

    expect(panel.territorio).toEqual({
      areaKm2: 98049.272,
      municipios: 184,
      municipiosPab: 149,
    });
    expect(db.callFor("territorios").sql).toContain(
      "SELECT DISTINCT cd_mun, territorio, asd_pab",
    );
    expect(db.callFor("territorios").sql).toContain("asd_pab = 'Sim'");
  });

  it("reads class codes from the class table, never from the request", async () => {
    const db = new AridezDatabaseFake();

    await loadAridezPanel(db.query, { ano: 2021, area: "semiarido" });

    expect(db.callFor("GROUP BY ano").sql).toContain(
      "FILTER (WHERE classe = '3'), 0) AS semiarido",
    );
    expect(db.callFor("GROUP BY ano").sql).toContain("semiarido = 'Sim'");
  });

  it("loads the whole-area municipalities for the map ignoring state and municipality", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
      uf: ["PE"],
      mun: ["2611101"],
    });
    const municipalQueries = db.calls.filter(({ sql }) =>
      sql.includes("GROUP BY cd_mun"),
    );

    expect(municipalQueries).toHaveLength(2);
    expect(
      municipalQueries.map(({ params }) => JSON.stringify(params)),
    ).toEqual([
      expect.stringContaining("2611101"),
      expect.not.stringContaining("2611101"),
    ]);
    expect(panel.mapa.map(({ cdMun }) => cdMun)).toEqual(["2611101"]);
  });

  it("reuses the municipal query for the map when no state or municipality is chosen", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(
      db.calls.filter(({ sql }) => sql.includes("GROUP BY cd_mun")),
    ).toHaveLength(1);
    expect(panel.mapa).toBe(panel.porMunicipio);
  });

  it("drops municipalities without classified area", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(panel.porMunicipio.map(({ nome }) => nome)).toEqual([
      "Petrolina (PE)",
    ]);
  });

  // O hover por estado do mapa soma as áreas dos municípios de cada estado.
  it("keeps each municipality's state", async () => {
    const db = new AridezDatabaseFake();
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(panel.mapa.map(({ cdMun, uf }) => [cdMun, uf])).toEqual([
      ["2611101", "PE"],
    ]);
    expect(db.callFor("GROUP BY cd_mun").sql).toContain("sigla_uf");
  });

  it("returns null areas for a year the view does not have", async () => {
    const db = new AridezDatabaseFake([2021]);
    const panel = await loadAridezPanel(db.query, {
      ano: 2021,
      area: "nordeste",
    });

    expect(panel.baseAreas).toBeNull();
  });

  it("starts empty for the failure fallback", () => {
    expect(emptyAridezPanel({ ano: 2021, area: "nordeste" })).toMatchObject({
      areas: null,
      porMunicipio: [],
      mapa: [],
    });
  });
});
