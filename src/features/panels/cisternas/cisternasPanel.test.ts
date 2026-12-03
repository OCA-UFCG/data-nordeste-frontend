import { describe, expect, it } from "vitest";
import {
  CISTERNAS_TOP_MUNICIPIOS,
  emptyCisternasPanel,
  loadCisternasPanel,
} from "@/features/panels/cisternas/cisternasPanel";

type RecordedQuery = { sql: string; params: unknown[] };

// Só o mapa termina em ORDER BY municipio_uf sem LIMIT; as opções de município
// citam o mesmo ORDER BY, mas rodam antes, por isso `callLast` pega o mapa.
const MAPA_ORDER = "ORDER BY municipio_uf";

// Nordeste em 2026 no gamma (01/12/2026), os mesmos números do protótipo.
const RESUMO_NORDESTE = {
  abastecimento: "1108343",
  producao: "162612",
  escolares: "7894",
  total: "1278849",
  abastecimento_mds: "984365",
  abastecimento_outros: "123978",
};

const ITAPIPOCA = {
  cd_mun: "2303709 ",
  sigla_uf: " CE",
  municipio_uf: "Itapipoca (CE)",
  abastecimento: "11780",
  producao: "964",
  escolares: "45",
  total: "12789",
};

const CARUARU = {
  cd_mun: "2604106",
  sigla_uf: "PE",
  municipio_uf: "Caruaru (PE)",
  abastecimento: "5777",
  producao: "469",
  escolares: "40",
  total: "6286",
};

const SERIE_NORDESTE = [
  { ano: "2010", total: "356056" },
  { ano: "2020", total: "1160120" },
  { ano: "2026", total: "1278849" },
];

class CisternasDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // `mes`: último mês carregado no ano; 4 é 2026 no gamma (01/12/2026).
  constructor(
    private readonly resumo: object = RESUMO_NORDESTE,
    private readonly mes: number | null = 4,
  ) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return this.rowsFor(sql) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.callLast(fragment);

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }

  private callLast(fragment: string): RecordedQuery | undefined {
    return [...this.calls].reverse().find(({ sql }) => sql.includes(fragment));
  }

  // A ordem importa: consultas de opções e de ranking também citam colunas
  // parecidas com as do resumo.
  private rowsFor(sql: string): object[] {
    if (sql.includes("DISTINCT sigla_uf")) {
      return [
        { sigla_uf: "CE", estado_uf: "Ceará" },
        { sigla_uf: "PE", estado_uf: "Pernambuco" },
      ];
    }
    if (sql.includes("TRIM(cd_mun)")) {
      return [
        { cd_mun: "2303709", municipio_uf: "Itapipoca (CE)" },
        { cd_mun: "2604106", municipio_uf: "Caruaru (PE)" },
      ];
    }
    if (sql.includes("ref_total_fonte")) return [{ mes: this.mes }];
    if (sql.includes("LIMIT 8")) return [ITAPIPOCA, CARUARU];
    if (sql.includes("ano <=")) return SERIE_NORDESTE;
    if (sql.includes("ORDER BY municipio_uf")) return [CARUARU, ITAPIPOCA];

    return sql.includes("AS abastecimento") ? [this.resumo] : [];
  }
}

const NORDESTE_2026 = { ano: 2026, area: "nordeste" } as const;

describe("loadCisternasPanel", () => {
  it("sums the uses of the selection into the summary", async () => {
    const db = new CisternasDatabaseFake();
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);

    expect(panel.resumo).toEqual({
      total: 1278849,
      abastecimento: 1108343,
      abastecimentoMds: 984365,
      abastecimentoOutros: 123978,
      producao: 162612,
      escolares: 7894,
    });
  });

  it("returns no summary when the selection has no cisterns", async () => {
    const db = new CisternasDatabaseFake({
      abastecimento: "0",
      producao: "0",
      escolares: "0",
      total: "0",
    });
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);

    expect(panel.resumo).toBeNull();
  });

  it("returns the series in ascending order, up to the selected year", async () => {
    const db = new CisternasDatabaseFake();
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);
    const serie = db.callFor("ano <=");

    expect(panel.serie).toEqual([
      { ano: 2010, total: 356056 },
      { ano: 2020, total: 1160120 },
      { ano: 2026, total: 1278849 },
    ]);
    expect(serie.params).toEqual([2026]);
    expect(serie.sql).toContain("ano <= $1");
    expect(serie.sql).toContain("ORDER BY ano");
    expect(serie.sql).not.toContain("ano = $");
  });

  it("draws the map from every municipality of the area, ignoring state and municipality", async () => {
    const db = new CisternasDatabaseFake();

    await loadCisternasPanel(db.query, {
      ...NORDESTE_2026,
      uf: ["CE"],
      mun: ["2303709"],
    });

    // O mapa e as opções de município citam ORDER BY municipio_uf; só o mapa tem as áreas.
    const mapa = db.callFor(MAPA_ORDER);

    expect(mapa.params).toEqual([2026]);
    expect(mapa.params).not.toContain("CE");
  });

  it("ranks the top municipalities with LIMIT 8 and maps the codes trimmed", async () => {
    const db = new CisternasDatabaseFake();
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);

    expect(db.callFor("LIMIT 8").sql).toContain(
      `LIMIT ${CISTERNAS_TOP_MUNICIPIOS}`,
    );
    expect(panel.porMunicipio[0]).toEqual({
      cdMun: "2303709",
      uf: "CE",
      nome: "Itapipoca (CE)",
      total: 12789,
      abastecimento: 11780,
      producao: 964,
      escolares: 45,
    });
  });

  it("reads the last loaded month of the selected year", async () => {
    const db = new CisternasDatabaseFake();
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);
    const referencia = db.callFor("ref_total_fonte");

    expect(panel.mesReferencia).toBe(4);
    expect(referencia.params).toEqual([2026]);
    expect(referencia.sql).toContain("WHERE ano = $1");
  });

  it("returns no reference month when the year has no load date", async () => {
    const db = new CisternasDatabaseFake(RESUMO_NORDESTE, null);
    const panel = await loadCisternasPanel(db.query, NORDESTE_2026);

    expect(panel.mesReferencia).toBeNull();
  });

  it("merges the state and municipality from the resolved selection", async () => {
    const db = new CisternasDatabaseFake();
    const panel = await loadCisternasPanel(db.query, {
      ...NORDESTE_2026,
      uf: ["CE", "XX"],
      mun: ["2303709", "9999999"],
    });

    expect(panel.filters).toEqual({
      ...NORDESTE_2026,
      uf: ["CE"],
      mun: ["2303709"],
    });
    expect(panel.ufs.map((item) => item.sigla)).toEqual(["CE", "PE"]);
    expect(panel.municipios.map((item) => item.cdMun)).toEqual([
      "2303709",
      "2604106",
    ]);
  });
});

describe("emptyCisternasPanel", () => {
  it("keeps the filters and empties every card", () => {
    const panel = emptyCisternasPanel(NORDESTE_2026);

    expect(panel.filters).toEqual(NORDESTE_2026);
    expect(panel.resumo).toBeNull();
    expect(panel.serie).toEqual([]);
    expect(panel.mapa).toEqual([]);
    expect(panel.porMunicipio).toEqual([]);
  });
});
