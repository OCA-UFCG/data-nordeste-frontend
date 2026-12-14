import { describe, expect, it } from "vitest";
import { ALFABETIZACAO_GRUPOS } from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import {
  emptyAlfabetizacaoPanel,
  loadAlfabetizacaoPanel,
  ordenarFaixas,
  taxaAlfabetizacao,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Linhas com os números do Nordeste no Censo 2022 (banco do gamma, 30/11/2026).
class AlfabetizacaoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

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
      return [
        { sigla_uf: "AL", estado_uf: "Alagoas" },
        { sigla_uf: "PE", estado_uf: "Pernambuco" },
      ];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2611606", municipio_uf: "Recife (PE)" }];
    }
    if (sql.includes("SUM(geral_pop)")) {
      return [
        {
          grupo_pop: "690459",
          grupo_alf: "541313",
          grupo_nalf: "149146",
          geral_pop: "42949009",
          geral_alf: "36859333",
          geral_nalf: "6089676",
          mulheres_alf: "281923",
          homens_alf: "259390",
        },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [
        { sigla_uf: "AL", estado_uf: "Alagoas", alf: "7017", pop: "10000" },
        { sigla_uf: "BA", estado_uf: "Bahia", alf: "8166", pop: "10000" },
      ];
    }
    if (sql.includes("GROUP BY idade")) {
      return [
        {
          idade: "65 anos ou mais",
          homens_alf: "423",
          homens_pop: "1000",
          mulheres_alf: "408",
          mulheres_pop: "1000",
        },
      ];
    }
    if (sql.includes("GROUP BY ano")) {
      return [
        {
          ano: 2010,
          grupo_pop: "160640",
          grupo_alf: "121455",
          grupo_nalf: "39181",
        },
        {
          ano: 2022,
          grupo_pop: "405132",
          grupo_alf: "332213",
          grupo_nalf: "72919",
        },
      ];
    }
    if (sql.includes("grupo_pop > 0") && sql.includes("ano = $1")) {
      return [
        {
          cd_mun: "2611606",
          nm_mun: "Recife",
          sigla_uf: "PE",
          alf: 94,
          pop: 97,
        },
      ];
    }

    return [];
  }
}

const { quilombola: QUILOMBOLA, indigena: INDIGENA } = ALFABETIZACAO_GRUPOS;

describe("taxaAlfabetizacao", () => {
  it("rounds to one decimal, like the panel shows", () => {
    expect(taxaAlfabetizacao(541_313, 690_459)).toBe(78.4);
  });

  it("keeps two decimals for the map, like the Drive QGIS", () => {
    expect(taxaAlfabetizacao(6_504, 10_000)).toBe(65);
    expect(taxaAlfabetizacao(6_504, 10_000, 2)).toBe(65.04);
  });

  it("has no rate without population", () => {
    expect(taxaAlfabetizacao(0, 0)).toBeNull();
  });
});

describe("ordenarFaixas", () => {
  it("keeps the card order and leaves missing groups empty", () => {
    const faixas = ordenarFaixas(
      [
        {
          idade: "15 a 19 anos",
          homens_alf: 95,
          homens_pop: 100,
          mulheres_alf: 0,
          mulheres_pop: 0,
        },
      ],
      QUILOMBOLA.faixas,
    );

    expect(faixas.map(({ faixa }) => faixa)).toEqual(
      QUILOMBOLA.faixas.map(({ faixa }) => faixa),
    );
    expect(faixas[0]).toEqual({
      faixa: "65 anos ou mais",
      homens: null,
      mulheres: null,
      pessoas: {
        homens: { alfabetizados: 0, populacao: 0 },
        mulheres: { alfabetizados: 0, populacao: 0 },
      },
    });
    expect(faixas.at(-1)).toEqual({
      faixa: "15 a 19 anos",
      homens: 95,
      mulheres: null,
      pessoas: {
        homens: { alfabetizados: 95, populacao: 100 },
        mulheres: { alfabetizados: 0, populacao: 0 },
      },
    });
  });

  it("sums 15 to 24 into one indigenous bar, like the Figma", () => {
    const faixas = ordenarFaixas(
      [
        {
          idade: "15 a 19 anos",
          homens_alf: 90,
          homens_pop: 100,
          mulheres_alf: 45,
          mulheres_pop: 50,
        },
        {
          idade: "20 a 24 anos",
          homens_alf: 70,
          homens_pop: 100,
          mulheres_alf: 0,
          mulheres_pop: 0,
        },
      ],
      INDIGENA.faixas,
    );

    expect(faixas.map(({ faixa }) => faixa)).not.toContain("15 a 19 anos");
    expect(faixas.at(-1)).toEqual({
      faixa: "15 a 24 anos",
      homens: 80,
      mulheres: 90,
      pessoas: {
        homens: { alfabetizados: 160, populacao: 200 },
        mulheres: { alfabetizados: 45, populacao: 50 },
      },
    });
  });
});

describe("loadAlfabetizacaoPanel", () => {
  it("returns totals, state and age rates and the municipal map", async () => {
    const db = new AlfabetizacaoDatabaseFake();
    const panel = await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "nordeste",
    });

    expect(panel.grupo).toEqual({
      populacao: 690_459,
      alfabetizados: 541_313,
      naoAlfabetizados: 149_146,
    });
    expect(panel.geral.alfabetizados).toBe(36_859_333);
    expect(panel.alfabetizadosPorSexo).toEqual({
      mulheres: 281_923,
      homens: 259_390,
    });
    expect(panel.faixas[0]).toEqual({
      faixa: "65 anos ou mais",
      homens: 42.3,
      mulheres: 40.8,
      pessoas: {
        homens: { alfabetizados: 423, populacao: 1000 },
        mulheres: { alfabetizados: 408, populacao: 1000 },
      },
    });
    expect(panel.mapa).toEqual([
      { code: "2611606", name: "Recife", uf: "PE", taxa: 96.91 },
    ]);
  });

  it("lists the states from the highest rate to the lowest", async () => {
    const db = new AlfabetizacaoDatabaseFake();
    const panel = await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "nordeste",
    });

    expect(panel.estados).toEqual([
      {
        sigla: "BA",
        nome: "Bahia",
        alfabetizados: 8166,
        populacao: 10000,
        taxa: 81.7,
        taxaMapa: 81.66,
      },
      {
        sigla: "AL",
        nome: "Alagoas",
        alfabetizados: 7017,
        populacao: 10000,
        taxa: 70.2,
        taxaMapa: 70.17,
      },
    ]);
  });

  it("offers only municipalities with a quilombola population", async () => {
    const db = new AlfabetizacaoDatabaseFake();

    await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "nordeste",
    });

    expect(db.callFor("municipio_uf FROM").sql).toContain("grupo_pop > 0");
  });

  it("keeps the default state comparison separate from the map outside Nordeste", async () => {
    const db = new AlfabetizacaoDatabaseFake();
    const panel = await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "semiarido",
    });
    expect(panel.referenciaEstadual?.filters.area).toBe("nordeste");
    expect(panel.filters.area).toBe("semiarido");
    expect(
      db.calls.filter((call) => call.sql.includes("GROUP BY sigla_uf")),
    ).toHaveLength(2);
  });

  // Feedback dos painéis (12/2026): o card por estado fica parado ao filtrar.
  it("cuts states by area only, not by state or municipality", async () => {
    const db = new AlfabetizacaoDatabaseFake();

    await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "nordeste",
      uf: ["PE"],
      mun: ["2611606"],
    });

    const estados = db.callFor("GROUP BY sigla_uf");
    const totais = db.callFor("SUM(geral_pop)");

    expect(estados.sql).not.toContain("cd_mun =");
    expect(estados.sql).not.toContain("sigla_uf =");
    expect(estados.params).toEqual([2022]);
    expect(totais.params).toEqual([2022, "PE", "2611606"]);
  });

  it("loads the map for every municipality, whatever the filters", async () => {
    const db = new AlfabetizacaoDatabaseFake();

    await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "semiarido",
      uf: ["PE"],
    });

    expect(db.callFor("ano = $1 AND grupo_pop > 0").params).toEqual([2022]);
  });
});

describe("loadAlfabetizacaoPanel for the indigenous population", () => {
  it("reads the indigenous view with the 2025 Caatinga column", async () => {
    const db = new AlfabetizacaoDatabaseFake();

    await loadAlfabetizacaoPanel(db.query, INDIGENA, {
      ano: 2010,
      area: "caatinga",
    });

    const totais = db.callFor("SUM(geral_pop)");

    expect(totais.sql).toContain("vw_alfabetizacao_indigena");
    expect(totais.sql).toContain("caat_25 AS caatinga");
    expect(totais.params).toEqual([2010]);
  });

  it("loads every census of the place for the historical series", async () => {
    const db = new AlfabetizacaoDatabaseFake();
    const panel = await loadAlfabetizacaoPanel(db.query, INDIGENA, {
      ano: 2022,
      area: "nordeste",
      uf: ["PE"],
    });

    expect(db.callFor("GROUP BY ano").params).toEqual(["PE"]);
    expect(panel.serie.map(({ ano }) => ano)).toEqual([2010, 2022]);
    expect(panel.serie[0].contagem.alfabetizados).toBe(121_455);
  });

  it("skips the series for the quilombola census, which has one year", async () => {
    const db = new AlfabetizacaoDatabaseFake();
    const panel = await loadAlfabetizacaoPanel(db.query, QUILOMBOLA, {
      ano: 2022,
      area: "nordeste",
    });

    expect(db.calls.some(({ sql }) => sql.includes("GROUP BY ano"))).toBe(
      false,
    );
    expect(panel.serie).toEqual([]);
  });
});

describe("emptyAlfabetizacaoPanel", () => {
  it("keeps the filters and has no data", () => {
    const panel = emptyAlfabetizacaoPanel({ ano: 2022, area: "nordeste" });

    expect(panel.filters).toEqual({ ano: 2022, area: "nordeste" });
    expect(panel.grupo.populacao).toBe(0);
    expect(panel.mapa).toEqual([]);
  });
});
