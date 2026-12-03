import { describe, expect, it } from "vitest";
import {
  emptySaudePanel,
  loadSaudePanel,
} from "@/features/panels/saude/saudePanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Só a consulta do mapa agrupa por município fora da subconsulta.
const MAPA_GROUP = "GROUP BY cd_mun, sigla_uf, municipio_uf";

// Nordeste em 2025 no gamma (30/11/2026).
const RESUMO_NORDESTE = {
  total: "90966",
  hospitais: "2332",
  ubs: "16878",
  postos: "3130",
};

class SaudeDatabaseFake {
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
    if (sql.includes("GROUP BY ano")) {
      return [
        { ano: 2010, total: "46687" },
        { ano: 2025, total: "90966" },
      ];
    }
    if (sql.includes("GROUP BY cat_estabelecimento")) {
      return [{ categoria: "Consultório isolado", total: "23058" }];
    }
    if (sql.includes("GROUP BY tipo_estab")) {
      return [{ tipo: "Consultório Isolado", total: "23058" }];
    }
    if (sql.includes(MAPA_GROUP)) {
      return [
        {
          cd_mun: "2304400 ",
          sigla_uf: "CE",
          municipio_uf: "Fortaleza (CE)",
          total: "7162",
        },
      ];
    }
    if (sql.includes("AS hospitais")) return [this.resumo];

    return [];
  }
}

const NORDESTE_2025 = { ano: 2025, area: "nordeste" } as const;

describe("loadSaudePanel", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new SaudeDatabaseFake();
    const panel = await loadSaudePanel(db.query, NORDESTE_2025);

    expect(panel.resumo).toEqual({
      total: 90966,
      hospitais: 2332,
      ubs: 16878,
      postos: 3130,
    });
    expect(panel.serie).toEqual([
      { ano: 2010, total: 46687 },
      { ano: 2025, total: 90966 },
    ]);
    expect(panel.tipos).toEqual([
      { tipo: "Consultório Isolado", total: 23058 },
    ]);
    expect(panel.categorias).toEqual([
      { categoria: "Consultório isolado", total: 23058 },
    ]);
    expect(panel.mapa).toEqual([
      { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", total: 7162 },
    ]);
  });

  // Regressão: a tabela base tem as linhas triplicadas; somar direto
  // triplicava o número (ver o comentário de SAUDE_VIEW).
  it("keeps one row per municipality, year and type before summing", async () => {
    const db = new SaudeDatabaseFake();

    await loadSaudePanel(db.query, NORDESTE_2025);

    db.calls.forEach(({ sql }) => {
      expect(sql).toContain("MAX(total) AS total");
      expect(sql).toMatch(/GROUP BY cd_mun,[^)]*ano,\s+tipo_estab/);
    });
  });

  it("counts the highlighted categories with fixed literals", async () => {
    const db = new SaudeDatabaseFake();

    await loadSaudePanel(db.query, NORDESTE_2025);

    const { sql } = db.callFor("AS hospitais");

    expect(sql).toContain("cat_estabelecimento = 'Hospital'");
    expect(sql).toContain(
      "cat_estabelecimento = 'Centro de saúde/ Unidade básica'",
    );
    expect(sql).toContain("cat_estabelecimento = 'Posto de saúde'");
  });

  it("returns no summary when the selection has no establishment", async () => {
    const db = new SaudeDatabaseFake({ total: null });
    const panel = await loadSaudePanel(db.query, NORDESTE_2025);

    expect(panel.resumo).toBeNull();
  });

  it("filters the series by place but not by year", async () => {
    const db = new SaudeDatabaseFake();

    await loadSaudePanel(db.query, { ...NORDESTE_2025, uf: ["CE"] });

    const serie = db.callFor("GROUP BY ano");

    expect(serie.sql).not.toMatch(/\bano = \$/);
    expect(serie.params).toEqual(["CE"]);
  });

  it("draws every municipality of the area on the map, whatever the filter", async () => {
    const db = new SaudeDatabaseFake();

    await loadSaudePanel(db.query, {
      ...NORDESTE_2025,
      uf: ["CE"],
      mun: ["2304400"],
    });

    expect(db.callFor(MAPA_GROUP).params).toEqual([2025]);
    expect(db.callFor("GROUP BY tipo_estab").params).toEqual([
      2025,
      "CE",
      "2304400",
    ]);
    expect(db.callFor("GROUP BY cat_estabelecimento").params).toEqual([
      2025,
      "CE",
      "2304400",
    ]);
  });
});

describe("emptySaudePanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptySaudePanel(NORDESTE_2025);

    expect(panel.filters).toEqual(NORDESTE_2025);
    expect(panel.resumo).toBeNull();
    expect(panel.tipos).toEqual([]);
    expect(panel.categorias).toEqual([]);
  });
});
