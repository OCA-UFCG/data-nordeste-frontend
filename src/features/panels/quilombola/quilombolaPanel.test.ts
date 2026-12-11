import { describe, expect, it } from "vitest";
import {
  emptyQuilombolaPanel,
  loadQuilombolaPanel,
} from "@/features/panels/quilombola/quilombolaPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Nordeste em 2022 no gamma (01/12/2026), os mesmos números do protótipo.
const RESUMO_NORDESTE = {
  populacao: "906337",
  populacaoGeral: "54658515",
  mulheres: "454553",
  homens: "451784",
  emTerritorio: "89395",
  foraTerritorio: "805709",
};

const ALCANTARA = {
  cd_mun: "2100204",
  sigla_uf: "MA",
  municipio_uf: "Alcântara (MA)",
  populacao: 15608,
  percentual: "84.52",
};

class QuilombolaDatabaseFake {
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
      return [{ sigla_uf: "MA", estado_uf: "Maranhão" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2100204", municipio_uf: "Alcântara (MA)" }];
    }

    return this.panelRowsFor(sql);
  }

  private panelRowsFor(sql: string): object[] {
    if (sql.includes("GROUP BY decada")) {
      return [
        { decada: 1, mulheres: "68021", homens: "70651" },
        { decada: 9, mulheres: "10085", homens: "7712" },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [{ sigla_uf: "MA", percentual: "3.97" }];
    }
    if (sql.includes("AS mulheres")) return [this.resumo];
    if (sql.includes("ORDER BY")) return [ALCANTARA];

    return [];
  }
}

const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;

describe("loadQuilombolaPanel", () => {
  it("turns the database rows into numbers for the cards", async () => {
    const db = new QuilombolaDatabaseFake();
    const panel = await loadQuilombolaPanel(db.query, NORDESTE_2022);

    expect(panel.resumo).toEqual({
      populacao: 906337,
      populacaoGeral: 54658515,
      mulheres: 454553,
      homens: 451784,
      emTerritorio: 89395,
      foraTerritorio: 805709,
    });
    expect(panel.ranking).toEqual([
      {
        cdMun: "2100204",
        uf: "MA",
        nome: "Alcântara (MA)",
        populacao: 15608,
        percentual: 84.52,
      },
    ]);
    expect(panel.estados).toEqual([{ uf: "MA", percentual: 3.97 }]);
  });

  it("labels the age groups with the decades of the population profile", async () => {
    const db = new QuilombolaDatabaseFake();
    const panel = await loadQuilombolaPanel(db.query, NORDESTE_2022);

    expect(panel.piramide).toEqual([
      { faixa: "0 a 9 anos", mulheres: 68021, homens: 70651 },
      { faixa: "80+ anos", mulheres: 10085, homens: 7712 },
    ]);
    expect(db.callFor("GROUP BY decada").sql).toContain(
      "LEAST((ordem_idade + 1) / 2, 9)",
    );
  });

  it("returns no summary when the selection has no quilombola people", async () => {
    const db = new QuilombolaDatabaseFake({ populacao: "0" });
    const panel = await loadQuilombolaPanel(db.query, NORDESTE_2022);

    expect(panel.resumo).toBeNull();
  });

  // O ranking municipal ignora o Município (feedback dos painéis, 10/12/2026).
  it("ranks only municipalities with quilombola people of the area and state, whatever the municipality", async () => {
    const db = new QuilombolaDatabaseFake();

    await loadQuilombolaPanel(db.query, {
      ...NORDESTE_2022,
      uf: ["MA"],
      mun: ["2100204"],
    });

    const ranking = db.callFor("populacao_total_quilombola > 0");

    expect(ranking.params).toEqual([2022, "MA"]);
  });

  it("draws every municipality and state of the area on the map, whatever the filter", async () => {
    const db = new QuilombolaDatabaseFake();

    await loadQuilombolaPanel(db.query, {
      ...NORDESTE_2022,
      uf: ["MA"],
      mun: ["2100204"],
    });

    const mapa = db.calls.find(
      ({ sql }) =>
        sql.includes("AS percentual") &&
        !sql.includes("populacao_total_quilombola > 0"),
    );

    expect(mapa?.params).toEqual([2022]);
    expect(db.callFor("GROUP BY sigla_uf").params).toEqual([2022]);
  });
});

// Regressão: a coluna pronta vem arredondada em 2 casas, e 14 municípios com
// população quilombola tinham 0.00, pintados como "Sem registro".
it("computes the share from the counts, not the rounded column", async () => {
  const db = new QuilombolaDatabaseFake();

  await loadQuilombolaPanel(db.query, NORDESTE_2022);

  db.calls.forEach(({ sql }) => {
    expect(sql).not.toContain("porcentagem_populacao_quilombola");
  });
  expect(db.callFor("populacao_total_quilombola > 0").sql).toContain(
    "100.0 * populacao_total_quilombola / NULLIF(populacao_total_geral, 0)",
  );
});

describe("emptyQuilombolaPanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyQuilombolaPanel(NORDESTE_2022);

    expect(panel.filters).toEqual(NORDESTE_2022);
    expect(panel.resumo).toBeNull();
    expect(panel.ranking).toEqual([]);
    expect(panel.mapa).toEqual([]);
  });
});
