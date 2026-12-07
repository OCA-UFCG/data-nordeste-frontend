import { describe, expect, it } from "vitest";
import {
  emptyMortalidadePanel,
  loadMortalidadePanel,
} from "@/features/panels/mortalidade/mortalidadePanel";

type RecordedQuery = { sql: string; params: unknown[] };

const SERIE_GROUP = "GROUP BY ano";
const ESTADOS_GROUP = "GROUP BY sigla_uf";
const RANKING_LIMIT = "LIMIT 5";

// Ranking e mapa leem as contagens por município sem somar.
const POR_MUNICIPIO = "obitos_infantis AS obitos";

// Nordeste em 2025 no gamma (30/11/2026), os números do Figma.
const RESUMO_NORDESTE = { nascidos: "679235", obitos: "8907" };

const PARARI = {
  cd_mun: "2510659 ",
  sigla_uf: "PB",
  municipio_uf: "Parari (PB)",
  nascidos: 18,
  obitos: 2,
};

class MortalidadeDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly resumo: object = RESUMO_NORDESTE) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  mapaCall(): RecordedQuery {
    const call = this.calls.find(
      ({ sql }) => sql.includes(POR_MUNICIPIO) && !sql.includes(RANKING_LIMIT),
    );

    if (!call) throw new Error("The map query was not run.");

    return call;
  }

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  private rowsFor(sql: string): object[] {
    if (sql.includes("DISTINCT sigla_uf")) {
      return [{ sigla_uf: "PB", estado_uf: "Paraíba" }];
    }
    if (sql.includes("TRIM(cd_mun) AS cd_mun, municipio_uf FROM")) {
      return [{ cd_mun: "2510659", municipio_uf: "Parari (PB)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes(SERIE_GROUP)) {
      return [
        { ano: 2010, nascidos: "841140", obitos: "13098" },
        { ano: 2025, nascidos: "679235", obitos: "8907" },
      ];
    }
    if (sql.includes(ESTADOS_GROUP))
      return [{ sigla_uf: "BA", obitos: "2335" }];
    if (sql.includes(POR_MUNICIPIO)) return [PARARI];

    return [this.resumo];
  }
}

const NORDESTE_2025 = { ano: 2025, area: "nordeste" } as const;

const PARARI_TAXA = (2 * 1000) / 18;

describe("loadMortalidadePanel", () => {
  it("computes the rates from the counts", async () => {
    const db = new MortalidadeDatabaseFake();
    const panel = await loadMortalidadePanel(db.query, NORDESTE_2025);

    expect(panel.resumo?.nascidos).toBe(679235);
    expect(panel.resumo?.obitos).toBe(8907);
    expect(panel.resumo?.taxa?.toFixed(2)).toBe("13.11");
    expect(panel.serie.map(({ taxa }) => taxa?.toFixed(2))).toEqual([
      "15.57",
      "13.11",
    ]);
    expect(panel.serie[0]).toMatchObject({
      ano: 2010,
      nascidos: 841140,
      obitos: 13098,
    });
    expect(panel.estados).toEqual([{ uf: "BA", obitos: 2335 }]);
  });

  it("returns the ranking and the map per municipality", async () => {
    const db = new MortalidadeDatabaseFake();
    const panel = await loadMortalidadePanel(db.query, NORDESTE_2025);
    const parari = {
      cdMun: "2510659",
      uf: "PB",
      nome: "Parari (PB)",
      nascidos: 18,
      obitos: 2,
      taxa: PARARI_TAXA,
    };

    expect(panel.ranking).toEqual([parari]);
    expect(panel.mapa).toEqual([parari]);
  });

  // Regressão: a view tem a linha "Brasil" (cd_mun = 0) em todos os anos
  // (INC-1); somá-la junta o país aos municípios.
  it("leaves the Brasil row out of every query", async () => {
    const db = new MortalidadeDatabaseFake();

    await loadMortalidadePanel(db.query, NORDESTE_2025);

    db.calls.forEach(({ sql }) => expect(sql).toContain("WHERE cd_mun <> 0"));
  });

  it("reads the Sudene area from ass_21, the column this view has", async () => {
    const db = new MortalidadeDatabaseFake();

    await loadMortalidadePanel(db.query, { ano: 2025, area: "sudene" });

    expect(db.callFor(SERIE_GROUP).sql).toContain("ass_21 AS sudene");
  });

  it("returns no summary when the selection has no live birth", async () => {
    const db = new MortalidadeDatabaseFake({ nascidos: "0", obitos: "0" });
    const panel = await loadMortalidadePanel(db.query, NORDESTE_2025);

    expect(panel.resumo).toBeNull();
  });

  it("breaks rate ties by name and skips municipalities without births", async () => {
    const db = new MortalidadeDatabaseFake();

    await loadMortalidadePanel(db.query, NORDESTE_2025);

    const { sql } = db.callFor(RANKING_LIMIT);

    expect(sql).toContain("nascidos > 0");
    expect(sql).toMatch(/DESC, municipio_uf\s+LIMIT 5/);
  });

  it("filters the series by place but not by year", async () => {
    const db = new MortalidadeDatabaseFake();

    await loadMortalidadePanel(db.query, { ...NORDESTE_2025, uf: ["PB"] });

    const serie = db.callFor(SERIE_GROUP);

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["PB"]);
  });

  it("ranks by state but ignores the municipality filter", async () => {
    const db = new MortalidadeDatabaseFake();

    await loadMortalidadePanel(db.query, {
      ...NORDESTE_2025,
      uf: ["PB"],
      mun: ["2510659"],
    });

    expect(db.callFor(ESTADOS_GROUP).params).toEqual([2025, "PB"]);
    expect(db.callFor(RANKING_LIMIT).params).toEqual([2025, "PB"]);
    expect(db.mapaCall().params).toEqual([2025]);
  });
});

describe("emptyMortalidadePanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyMortalidadePanel(NORDESTE_2025);

    expect(panel.filters).toEqual(NORDESTE_2025);
    expect(panel.resumo).toBeNull();
    expect(panel.ranking).toEqual([]);
    expect(panel.mapa).toEqual([]);
  });
});
