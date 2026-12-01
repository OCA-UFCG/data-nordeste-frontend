import { describe, expect, it } from "vitest";
import {
  coberturasPorVacina,
  coberturaVacinal,
  emptyImunizacaoPanel,
  IMUNIZACAO_PUBLICOS,
  loadImunizacaoPanel,
  ordenarPublicos,
} from "@/features/panels/imunizacao/imunizacaoPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Linhas no formato de `sau_imunizacao.vw_imunizacao_anual` já agregadas
// pelas consultas do painel; os números são de exemplo.
class ImunizacaoDatabaseFake {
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
        { sigla_uf: "CE", estado_uf: "Ceará" },
        { sigla_uf: "PE", estado_uf: "Pernambuco" },
      ];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2611606", municipio_uf: "Recife (PE)" }];
    }
    if (sql.includes("GROUP BY publico_alvo")) {
      return [
        { publico_alvo: "Ao nascer", doses: "2300000", publico: "2700000" },
        { publico_alvo: "Multifaixa etária", doses: "6300000", publico: null },
      ];
    }
    if (sql.includes("GROUP BY vacina")) {
      return [
        { vacina: "Varicela", doses: "6582", publico: "10000", meta: "95" },
        { vacina: "BCG", doses: "10286", publico: "10000", meta: "90" },
        { vacina: "Hepatite B", doses: "7290", publico: "10000", meta: null },
        { vacina: "Pólio oral", doses: "15", publico: "0", meta: "95" },
      ];
    }
    if (sql.includes("GROUP BY cd_mun")) {
      return [
        {
          cd_mun: "2611606",
          nm_mun: "Recife",
          sigla_uf: "PE",
          doses: "912",
          publico: "1000",
        },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [
        { sigla_uf: "CE", estado_uf: "Ceará", doses: "881", publico: "1000" },
      ];
    }

    return [{ doses: "18600000", publico: "24400000" }];
  }
}

describe("coberturaVacinal", () => {
  it("divide as doses pelo público-alvo, na casa pedida", () => {
    expect(coberturaVacinal(93_560, 100_000, 2)).toBe(93.56);
    expect(coberturaVacinal(2, 3)).toBe(66.7);
  });

  it("não tem cobertura sem público-alvo", () => {
    expect(coberturaVacinal(8, 0)).toBeNull();
  });
});

describe("ordenarPublicos", () => {
  it("segue a ordem do Figma e zera público sem linha", () => {
    const publicos = ordenarPublicos([
      { publico_alvo: "1 ano de idade", doses: "10", publico: "12" },
    ]);

    expect(publicos.map(({ publicoAlvo }) => publicoAlvo)).toEqual([
      ...IMUNIZACAO_PUBLICOS,
    ]);
    expect(publicos[2]).toEqual({
      publicoAlvo: "1 ano de idade",
      doses: 10,
      publico: 12,
    });
    expect(publicos[0]).toEqual({
      publicoAlvo: "Ao nascer",
      doses: 0,
      publico: 0,
    });
  });
});

describe("coberturasPorVacina", () => {
  it("ordena da maior cobertura para a menor e tira vacina sem público", () => {
    const vacinas = coberturasPorVacina([
      { vacina: "Varicela", doses: "6582", publico: "10000", meta: "95" },
      { vacina: "BCG", doses: "10286", publico: "10000", meta: "90" },
      { vacina: "Pólio oral", doses: "15", publico: "0", meta: "95" },
    ]);

    expect(vacinas).toEqual([
      { vacina: "BCG", cobertura: 102.86, meta: 90 },
      { vacina: "Varicela", cobertura: 65.82, meta: 95 },
    ]);
  });

  it("mantém a meta nula do banco", () => {
    const [vacina] = coberturasPorVacina([
      { vacina: "Hepatite B", doses: "1", publico: "2", meta: null },
    ]);

    expect(vacina.meta).toBeNull();
  });
});

describe("loadImunizacaoPanel", () => {
  it("monta totais, públicos, vacinas, mapa e estados do recorte", async () => {
    const db = new ImunizacaoDatabaseFake();
    const panel = await loadImunizacaoPanel(db.query, {
      ano: 2025,
      area: "nordeste",
    });

    expect(panel.totais).toEqual({ doses: 18_600_000, publico: 24_400_000 });
    expect(panel.publicos[0]).toEqual({
      publicoAlvo: "Ao nascer",
      doses: 2_300_000,
      publico: 2_700_000,
    });
    expect(panel.publicos[3].publico).toBe(0);
    expect(panel.vacinas.map(({ vacina }) => vacina)).toEqual([
      "BCG",
      "Hepatite B",
      "Varicela",
    ]);
    expect(panel.mapa).toEqual([
      { code: "2611606", name: "Recife", uf: "PE", cobertura: 91.2 },
    ]);
    expect(panel.estados).toEqual([
      { sigla: "CE", nome: "Ceará", cobertura: 88.1 },
    ]);
  });

  it("filtra os cards pelo recorte e o mapa só pelo ano", async () => {
    const db = new ImunizacaoDatabaseFake();

    await loadImunizacaoPanel(db.query, {
      ano: 2024,
      area: "semiarido",
      uf: ["PE"],
      mun: ["2611606"],
    });

    expect(db.callFor("GROUP BY vacina").params).toEqual([
      2024,
      "PE",
      "2611606",
    ]);
    expect(db.callFor("GROUP BY vacina").sql).toContain("semiarido = 'Sim'");
    expect(db.callFor("GROUP BY cd_mun").params).toEqual([2024]);

    // Os estados comparam estados: o município não recorta.
    expect(db.callFor("GROUP BY sigla_uf").params).toEqual([2024, "PE"]);
  });

  it("descarta município da URL que não está nas opções", async () => {
    const db = new ImunizacaoDatabaseFake();
    const panel = await loadImunizacaoPanel(db.query, {
      ano: 2025,
      area: "nordeste",
      mun: ["2304400"],
    });

    expect(panel.filters.mun).toBeUndefined();
  });
});

describe("emptyImunizacaoPanel", () => {
  it("devolve o painel sem dados com os filtros pedidos", () => {
    const filters = { ano: 2025, area: "nordeste" } as const;

    expect(emptyImunizacaoPanel(filters)).toMatchObject({
      filters,
      totais: { doses: 0, publico: 0 },
      vacinas: [],
      mapa: [],
    });
  });
});
