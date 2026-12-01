import { describe, expect, it } from "vitest";
import {
  domiciliosComColeta,
  emptyLixoPanel,
  loadLixoPanel,
  percentualDomicilios,
  toLixoContagem,
} from "@/features/panels/lixo/lixoPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Nordeste em 2022 no gamma (01/12/2026): as somas por destino do recorte.
const NORDESTE_2022 = {
  total: "18794816",
  coletado: "14023339",
  cacamba: "1632191",
  queimado: "2748740",
  enterrado: "52366",
  jogado: "279630",
  outro: "58550",
};

const FORTALEZA = {
  cd_mun: "2304400",
  nm_mun: "Fortaleza",
  sigla_uf: "CE",
  total: "860139",
  coletado: "818051",
  cacamba: "38783",
  queimado: "238",
  enterrado: "32",
  jogado: "2391",
  outro: "644",
};

// Linhas no formato de `infra_destino_lixo.destinacao_lixo_geral_view` já
// agregadas pelas consultas do painel.
class LixoDatabaseFake {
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
      return [{ sigla_uf: "CE", estado_uf: "Ceará" }];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [{ cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" }];
    }
    if (sql.includes("GROUP BY ano")) {
      return [
        {
          ano: "2010",
          total: "14922901",
          coletado: "9500000",
          cacamba: "1688404",
        },
        { ano: 2022, ...NORDESTE_2022 },
      ];
    }
    if (sql.includes("GROUP BY sigla_uf")) {
      return [{ sigla_uf: "CE", estado_uf: "Ceará", ...NORDESTE_2022 }];
    }
    if (sql.includes("ORDER BY total DESC")) return [FORTALEZA];
    if (sql.includes("WHERE ano = $1")) return [FORTALEZA];

    return [NORDESTE_2022];
  }
}

describe("percentualDomicilios", () => {
  it("divide as somas e arredonda em uma casa", () => {
    expect(percentualDomicilios(14_023_339, 18_794_816)).toBe(74.6);
  });

  it("sem domicílios não há percentual", () => {
    expect(percentualDomicilios(0, 0)).toBeNull();
  });
});

describe("domiciliosComColeta", () => {
  it("soma o coletado no domicílio e a caçamba, como o Power BI", () => {
    const { destinos } = toLixoContagem(NORDESTE_2022);

    // 83,3% no Nordeste em 2022, o valor da série do Power BI.
    expect(domiciliosComColeta(destinos)).toBe(15_655_530);
  });
});

describe("loadLixoPanel", () => {
  it("lê os totais, a série, os municípios, o mapa e os estados", async () => {
    const db = new LixoDatabaseFake();
    const panel = await loadLixoPanel(db.query, {
      ano: 2022,
      area: "nordeste",
    });

    expect(panel.totais.destinos.jogado).toBe(279_630);
    expect(panel.serie.map(({ ano, percentual }) => [ano, percentual])).toEqual(
      [
        [2010, 75],
        [2022, 83.3],
      ],
    );
    expect(panel.porMunicipio[0]).toMatchObject({
      code: "2304400",
      name: "Fortaleza (CE)",
      total: 860_139,
    });
    expect(panel.mapa[0]).toMatchObject({ code: "2304400", percentual: 99.6 });
    expect(panel.estados).toEqual([
      { sigla: "CE", nome: "Ceará", percentual: 83.3 },
    ]);
  });

  it("a série ignora o ano e o mapa ignora o estado", async () => {
    const db = new LixoDatabaseFake();

    await loadLixoPanel(db.query, { ano: 2010, area: "nordeste", uf: ["CE"] });

    expect(db.callFor("GROUP BY ano").params).toEqual(["CE"]);
    expect(db.callFor("WHERE ano = $1").params).toEqual([2010]);
  });
});

describe("emptyLixoPanel", () => {
  it("zera as contagens para os cards mostrarem o erro", () => {
    const panel = emptyLixoPanel({ ano: 2022, area: "nordeste" });

    expect(panel.totais.total).toBe(0);
    expect(panel.porMunicipio).toEqual([]);
  });
});
