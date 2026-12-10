import { describe, expect, it } from "vitest";
import {
  emptyNivelInstrucaoGeral,
  loadNivelInstrucaoGeral,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";

type RecordedQuery = { sql: string; params: unknown[] };

// Nordeste em 2022 no gamma (07/12/2026), iguais ao Figma.
const NIVEIS_NORDESTE = {
  sem: "15410166",
  fund: "4415858",
  medio: "10208364",
  sup: "4494747",
};

const SALVADOR = {
  cd_mun: "2927408",
  municipio_uf: "Salvador (BA)",
  sem: "390954",
  fund: "237240",
  medio: "694933",
  sup: "360866",
  adultos: "1683993",
};

class NivelGeralDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly niveis: object = NIVEIS_NORDESTE) {}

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
    if (sql.includes("GROUP BY sexo")) {
      return [
        {
          sexo: "Homens",
          sem: "7896667",
          fund: "2125303",
          medio: "4534953",
          sup: "1652930",
        },
        {
          sexo: "Mulheres",
          sem: "7513499",
          fund: "2290555",
          medio: "5673411",
          sup: "2841817",
        },
      ];
    }
    if (sql.includes("GROUP BY cd_mun")) return [SALVADOR];

    return [this.niveis];
  }
}

const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;

describe("loadNivelInstrucaoGeral", () => {
  it("gives each level its total and its share of the adults", async () => {
    const db = new NivelGeralDatabaseFake();
    const panel = await loadNivelInstrucaoGeral(db.query, NORDESTE_2022);

    expect(panel.niveis.map(({ key, total }) => [key, total])).toEqual([
      ["sem", 15410166],
      ["fund", 4415858],
      ["medio", 10208364],
      ["sup", 4494747],
    ]);
    expect(panel.niveis[0].label).toBe("Fundamental incompleto");
    expect(panel.niveis[0].pct).toBeCloseTo(44.63, 2);
    expect(panel.niveis[3].pct).toBeCloseTo(13.02, 2);
  });

  it("turns the sex and municipality rows into counts", async () => {
    const db = new NivelGeralDatabaseFake();
    const panel = await loadNivelInstrucaoGeral(db.query, NORDESTE_2022);

    expect(panel.sexo[1]).toEqual({
      sexo: "Mulheres",
      niveis: { sem: 7513499, fund: 2290555, medio: 5673411, sup: 2841817 },
    });
    expect(panel.porMunicipio).toEqual([
      {
        cdMun: "2927408",
        nome: "Salvador (BA)",
        adultos: 1683993,
        niveis: { sem: 390954, fund: 237240, medio: 694933, sup: 360866 },
      },
    ]);
  });

  it("returns no levels when the selection has no adults", async () => {
    const db = new NivelGeralDatabaseFake({
      sem: null,
      fund: null,
      medio: null,
      sup: null,
    });
    const panel = await loadNivelInstrucaoGeral(db.query, NORDESTE_2022);

    expect(panel.niveis).toEqual([]);
  });

  it("lists municipalities by adults within the chosen state and year", async () => {
    const db = new NivelGeralDatabaseFake();

    await loadNivelInstrucaoGeral(db.query, { ...NORDESTE_2022, uf: ["BA"] });

    const municipios = db.callFor("GROUP BY cd_mun");

    expect(municipios.sql).toContain("ORDER BY adultos DESC");
    expect(municipios.sql).toContain("sexo IS NOT NULL");
    expect(municipios.params).toEqual([2022, "BA"]);
  });
});

describe("emptyNivelInstrucaoGeral", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyNivelInstrucaoGeral(NORDESTE_2022);

    expect(panel.filters).toEqual(NORDESTE_2022);
    expect(panel.niveis).toEqual([]);
    expect(panel.porMunicipio).toEqual([]);
  });
});
