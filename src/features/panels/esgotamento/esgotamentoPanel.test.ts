import { describe, expect, it } from "vitest";
import {
  emptyEsgotamentoPanel,
  ESGOTAMENTO_CATEGORIAS,
  loadEsgotamentoPanel,
  sharePct,
} from "@/features/panels/esgotamento/esgotamentoPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Somas do Nordeste no gamma (01/12/2026), com os nomes das colunas da view.
const RESUMO_2022 = {
  total: "18794816",
  rede_geral_ou_pluvial: "7553855",
  fossa_septica_ou_fossa_filtro: "3632237",
  fossa_rudimentar_ou_buraco: "6267753",
  vala: "437956",
  rio_lago_corrego_ou_mar: "320821",
  outra_forma: "296805",
  nao_tinham_banheiro_e_ou_sanitario: "285389",
};

const RESUMO_2000 = {
  ...RESUMO_2022,
  total: "11398046",
  rede_geral_ou_pluvial: "2921625",
  fossa_septica_ou_fossa_filtro: "1476413",
  fossa_rudimentar_ou_buraco: "0",
  vala: "0",
  rio_lago_corrego_ou_mar: "0",
  outra_forma: "4439179",
  nao_tinham_banheiro_e_ou_sanitario: "2560829",
};

class EsgotamentoDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(private readonly resumo: object = RESUMO_2022) {}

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
    if (sql.includes("SUM(total) AS total,")) return [this.resumo];
    if (sql.includes("GROUP BY ano")) {
      return [
        { ano: 2000, rede: "2921625", total: "11398046" },
        { ano: 2010, rede: "5069394", total: "14922901" },
        { ano: 2022, rede: "7553855", total: "18794816" },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [{ sigla_uf: "CE ", rede: "1155282", total: "3020374" }];
    }

    return this.municipioRowsFor(sql);
  }

  private municipioRowsFor(sql: string): object[] {
    if (sql.includes("AS sem, total")) {
      return [{ municipio_uf: "Buriti (MA)", sem: "3211", total: "8083" }];
    }
    if (sql.includes("ORDER BY municipio_uf")) {
      return [
        {
          cd_mun: "2304400 ",
          sigla_uf: "CE",
          municipio_uf: "Fortaleza (CE)",
          rede: "583477",
          total: "860139",
        },
      ];
    }

    return [];
  }
}

const NORDESTE_2022 = { ano: 2022, area: "nordeste" } as const;
const FORTALEZA_2022 = { ...NORDESTE_2022, uf: ["CE"], mun: ["2304400"] };

describe("loadEsgotamentoPanel", () => {
  it("turns the sums into the panel numbers", async () => {
    const db = new EsgotamentoDatabaseFake();
    const { resumo } = await loadEsgotamentoPanel(db.query, NORDESTE_2022);

    expect(resumo?.total).toBe(18794816);
    expect(sharePct(resumo!.rede, resumo!.total)).toBeCloseTo(40.2, 1);
    expect(sharePct(resumo!.semBanheiro, resumo!.total)).toBeCloseTo(1.5, 1);
  });

  it("returns no summary when the territory has no households", async () => {
    const db = new EsgotamentoDatabaseFake({ ...RESUMO_2022, total: "0" });
    const { resumo } = await loadEsgotamentoPanel(db.query, NORDESTE_2022);

    expect(resumo).toBeNull();
  });

  it("reads the series for every year", async () => {
    const db = new EsgotamentoDatabaseFake();
    const { serie } = await loadEsgotamentoPanel(db.query, NORDESTE_2022);

    expect(db.callFor("GROUP BY ano").sql).not.toContain("ano = $");
    expect(serie.map((point) => point.ano)).toEqual([2000, 2010, 2022]);
    expect(serie.map((point) => point.redePct.toFixed(1))).toEqual([
      "25.6",
      "34.0",
      "40.2",
    ]);
  });

  it("maps every municipality of the area, ignoring state and municipality", async () => {
    const db = new EsgotamentoDatabaseFake();
    const { mapa, estados } = await loadEsgotamentoPanel(
      db.query,
      FORTALEZA_2022,
    );

    expect(db.callFor("rede_geral_ou_pluvial AS rede, total").params).toEqual([
      2022,
    ]);
    expect(db.callFor("GROUP BY sigla_uf").params).toEqual([2022]);
    expect(mapa[0].cdMun).toBe("2304400");
    expect(mapa[0].redePct).toBeCloseTo(67.8, 1);
    expect(estados).toEqual([{ uf: "CE", redePct: expect.closeTo(38.2, 1) }]);
  });

  it("ranks the municipalities without bathroom within the chosen states", async () => {
    const db = new EsgotamentoDatabaseFake();
    const { ranking } = await loadEsgotamentoPanel(db.query, FORTALEZA_2022);
    const call = db.callFor("AS sem, total");

    expect(call.sql).not.toContain("LIMIT");
    expect(call.params).toContain("CE");
    expect(call.params).not.toContain("2304400");
    expect(ranking[0].nome).toBe("Buriti (MA)");
    expect(ranking[0].semBanheiroPct).toBeCloseTo(39.7, 1);
  });

  it("keeps the 2000 zeros as zeros", async () => {
    const db = new EsgotamentoDatabaseFake(RESUMO_2000);
    const { resumo } = await loadEsgotamentoPanel(db.query, {
      ...NORDESTE_2022,
      ano: 2000,
    });

    expect(resumo?.vala).toBe(0);
    expect(resumo?.rudimentar).toBe(0);
    expect(resumo?.outra).toBe(4439179);
  });

  it("sums every category column the view has", async () => {
    const db = new EsgotamentoDatabaseFake();

    await loadEsgotamentoPanel(db.query, NORDESTE_2022);
    ESGOTAMENTO_CATEGORIAS.forEach(({ column }) =>
      expect(db.callFor("SUM(total) AS total,").sql).toContain(
        `SUM(${column}) AS ${column}`,
      ),
    );
  });
});

describe("sharePct", () => {
  it("never divides by zero", () => {
    expect(sharePct(5, 0)).toBe(0);
    expect(sharePct(1, 4)).toBe(25);
  });
});

describe("emptyEsgotamentoPanel", () => {
  it("keeps the filters and nothing else", () => {
    const panel = emptyEsgotamentoPanel(NORDESTE_2022);

    expect(panel.filters).toEqual(NORDESTE_2022);
    expect(panel.resumo).toBeNull();
    expect(panel.ranking).toEqual([]);
  });
});
