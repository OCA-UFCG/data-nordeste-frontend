import { describe, expect, it } from "vitest";
import {
  emptyAnalfabetismoPanel,
  loadAnalfabetismoPanel,
} from "@/features/panels/analfabetismo/analfabetismoPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Valores do Nordeste em 2022 no gamma (30/11/2026).
const RESUMO_NORDESTE = {
  nao: "6123753",
  alf: "36981004",
  total: "43095117",
};

class AnalfabetismoDatabaseFake {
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
      return [{ sigla_uf: "PE", estado_uf: "Pernambuco" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2611606", municipio_uf: "Recife (PE)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes("MAX(media_nacional)")) return [{ media: "0.0700" }];
    if (sql.includes("GROUP BY ano")) {
      return [
        { ano: 2000, nao: "7895342", total: "31772107" },
        { ano: 2022, nao: "6123753", total: "43104757" },
      ];
    }
    if (sql.includes("porte_municipio AS porte")) {
      return [
        { porte: "Municípios com mais de 500 mil habitantes", taxa: "5.6" },
      ];
    }
    if (sql.includes("faixa_etaria AS faixa")) {
      return [{ faixa: "15 a 19 anos", cor: "Parda", taxa: "2.4" }];
    }
    if (sql.includes("GROUP BY cd_mun")) {
      return [
        {
          cd_mun: "2611606 ",
          sigla_uf: "PE",
          municipio_uf: "Recife (PE)",
          taxa: "4.1",
        },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [{ sigla_uf: "PE ", taxa: "11.5" }];
    }
    if (sql.includes("SUM(total) AS total")) return [this.resumo];

    return [];
  }
}

const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;

describe("loadAnalfabetismoPanel", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new AnalfabetismoDatabaseFake();
    const panel = await loadAnalfabetismoPanel(db.query, NORDESTE_2022);

    expect(panel.mediaNacional).toBe(7);
    expect(panel.resumo?.naoAlfabetizadas).toBe(6123753);
    expect(panel.resumo?.alfabetizadas).toBe(36981004);
    expect(panel.resumo?.taxa).toBeCloseTo(14.21, 2);
    expect(panel.serie).toEqual([
      { ano: 2000, naoAlfabetizadas: 7895342, total: 31772107 },
      { ano: 2022, naoAlfabetizadas: 6123753, total: 43104757 },
    ]);
    expect(panel.porte).toEqual([{ porte: "Mais de 500 mil", taxa: 5.6 }]);
    expect(panel.corIdade[0].taxas).toEqual([null, null, null, 2.4, null]);
    expect(panel.mapa).toEqual([
      { cdMun: "2611606", uf: "PE", nome: "Recife (PE)", taxa: 4.1 },
    ]);
    expect(panel.estados).toEqual([{ uf: "PE", taxa: 11.5 }]);
  });

  it("returns no summary when the selection has nobody aged 15 or more", async () => {
    const db = new AnalfabetismoDatabaseFake({ nao: null, total: null });
    const panel = await loadAnalfabetismoPanel(db.query, NORDESTE_2022);

    expect(panel.resumo).toBeNull();
  });

  it("filters the series by place but not by year", async () => {
    const db = new AnalfabetismoDatabaseFake();

    await loadAnalfabetismoPanel(db.query, { ...NORDESTE_2022, uf: ["PE"] });

    const serie = db.callFor("GROUP BY ano");

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["PE"]);
  });

  it("draws every municipality and state of the area on the map, whatever the filter", async () => {
    const db = new AnalfabetismoDatabaseFake();

    await loadAnalfabetismoPanel(db.query, {
      ...NORDESTE_2022,
      uf: ["PE"],
      mun: ["2611606"],
    });

    expect(db.callFor("GROUP BY cd_mun").params).toEqual([2022]);
    expect(db.callFor("GROUP BY sigla_uf").params).toEqual([2022]);
    expect(db.callFor("porte_municipio AS porte").params).toEqual([
      2022,
      "PE",
      "2611606",
    ]);
  });

  it("reads the national average without a territorial filter", async () => {
    const db = new AnalfabetismoDatabaseFake();

    await loadAnalfabetismoPanel(db.query, { ...NORDESTE_2022, uf: ["PE"] });

    const media = db.callFor("MAX(media_nacional)");

    expect(media.sql).not.toContain("nordeste = 'Sim'");
    expect(media.params).toEqual([2022]);
  });
});

describe("emptyAnalfabetismoPanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyAnalfabetismoPanel(NORDESTE_2022);

    expect(panel.filters).toEqual(NORDESTE_2022);
    expect(panel.resumo).toBeNull();
    expect(panel.mapa).toEqual([]);
  });
});
