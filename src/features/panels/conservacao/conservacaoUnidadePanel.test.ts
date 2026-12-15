import { describe, expect, it, vi } from "vitest";
import {
  emptyConservacaoUnidadePanel,
  loadConservacaoUnidadePanel,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

type RecordedQuery = { sql: string; params: unknown[] };

// APA Aldeia-Beberibe no gamma (02/12/2026), o exemplo do Figma. O `pg`
// devolve `numeric` como string.
const ALDEIA_ROW = {
  cd_cnuc: "261928",
  nm_uc: "Área de Proteção Ambiental Aldeia-Beberibe",
  ano_uc: "2010",
  grupo_manejo: "Uso Sustentável",
  cat_manejo: "Área de Proteção Ambiental",
  esfera: "Estadual",
  biomas: "Mata Atlântica",
  area_ha: "31661.75",
  pop_total: "58818",
  pop_ind: "108",
  pop_quil: "5",
  ppgiri: "Sem informação",
  plano_manejo_1: "Portaria 166/2013 de 08/11/2013",
  ato_legal: "Decreto 34.692/2010 de 17/03/2010",
  doc_conselho: "Portaria 076/2018 de 08/06/2018",
};

const OPTION_ROWS = [
  { cd_cnuc: "9", nm_uc: "Reserva Biológica Guaribas" },
  { cd_cnuc: "5", nm_uc: "Arie Mangue de Santa Teresa" },
  { cd_cnuc: "261928", nm_uc: "Área de Proteção Ambiental Aldeia-Beberibe" },
];

// GEODATA_DIR sem o arquivo da UC: o contorno vem null.
const NO_GEODATA = async () => null;

class UcDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  constructor(
    private readonly options: object[] = OPTION_ROWS,
    private readonly unit: object = ALDEIA_ROW,
  ) {}

  readonly query = async <Row>(sql: string, params: unknown[]) => {
    this.calls.push({ sql, params });

    return (
      sql.includes("WHERE cd_cnuc = $1") ? [this.unit] : this.options
    ) as Row[];
  };

  callFor(fragment: string): RecordedQuery {
    const call = this.calls.find(({ sql }) => sql.includes(fragment));

    if (!call) throw new Error(`No query containing "${fragment}" was run.`);

    return call;
  }
}

describe("loadConservacaoUnidadePanel", () => {
  it("sorts the options in pt-BR", async () => {
    const panel = await loadConservacaoUnidadePanel(
      new UcDatabaseFake().query,
      null,
      NO_GEODATA,
    );

    expect(panel.opcoes.map((option) => option.nome)).toEqual([
      "Área de Proteção Ambiental Aldeia-Beberibe",
      "Arie Mangue de Santa Teresa",
      "Reserva Biológica Guaribas",
    ]);
  });

  it("loads the requested unit with numbers parsed", async () => {
    const database = new UcDatabaseFake();
    const panel = await loadConservacaoUnidadePanel(
      database.query,
      "261928",
      NO_GEODATA,
    );

    expect(panel.unidade).toEqual({
      cdCnuc: "261928",
      nome: "Área de Proteção Ambiental Aldeia-Beberibe",
      ano: "2010",
      grupo: "Uso Sustentável",
      categoria: "Área de Proteção Ambiental",
      esfera: "Estadual",
      biomas: "Mata Atlântica",
      areaHa: 31661.75,
      popTotal: 58818,
      popIndigena: 108,
      popQuilombola: 5,
      ppgiri: "Sem informação",
      planoManejo: "Portaria 166/2013 de 08/11/2013",
      atoLegal: "Decreto 34.692/2010 de 17/03/2010",
      conselhoGestor: "Portaria 076/2018 de 08/06/2018",
    });
    expect(database.callFor("WHERE cd_cnuc = $1").params).toEqual(["261928"]);
    expect(
      database.calls.every(({ sql }) => sql.includes("DISTINCT ON (cd_cnuc)")),
    ).toBe(true);
  });

  it.each([null, "999"])(
    "falls back to the first option for %j",
    async (uc) => {
      const database = new UcDatabaseFake();
      const panel = await loadConservacaoUnidadePanel(
        database.query,
        uc,
        NO_GEODATA,
      );

      expect(panel.filters.uc).toBe("261928");
      expect(database.callFor("WHERE cd_cnuc = $1").params).toEqual(["261928"]);
    },
  );

  it("keeps missing populations as null", async () => {
    const unit = {
      ...ALDEIA_ROW,
      pop_total: null,
      pop_ind: null,
      pop_quil: null,
    };
    const panel = await loadConservacaoUnidadePanel(
      new UcDatabaseFake(OPTION_ROWS, unit).query,
      "261928",
      NO_GEODATA,
    );

    expect(panel.unidade).toMatchObject({
      popTotal: null,
      popIndigena: null,
      popQuilombola: null,
    });
  });

  it("skips the unit query without options", async () => {
    const database = new UcDatabaseFake([]);
    const panel = await loadConservacaoUnidadePanel(
      database.query,
      "261928",
      NO_GEODATA,
    );

    expect(panel.unidade).toBeNull();
    expect(panel.filters.uc).toBe("");
    expect(database.calls).toHaveLength(1);
  });
});

// Quadrado de 1° no equador: o enquadramento vai de 0,0 a 1,1.
const SQUARE_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { code: "261928" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [0, 1],
            [1, 1],
            [1, 0],
            [0, 0],
            [0, 1],
          ],
        ],
      },
    },
  ],
};

// Leitor do GEODATA_DIR controlado pelo teste: guarda os caminhos pedidos e
// devolve o GeoJSON dado, ou lança o erro dado.
class GeodataReaderFake {
  readonly requested: string[][] = [];

  constructor(private readonly result: unknown) {}

  readonly read = async (segments: string[]) => {
    this.requested.push(segments);
    if (this.result instanceof Error) throw this.result;

    return this.result;
  };
}

describe("loadConservacaoUnidadePanel outline", () => {
  it("loads the outline of the chosen unit", async () => {
    const reader = new GeodataReaderFake(SQUARE_GEOJSON);
    const panel = await loadConservacaoUnidadePanel(
      new UcDatabaseFake().query,
      "261928",
      reader.read,
    );

    expect(reader.requested).toEqual([["vector", "ucs", "261928.geojson"]]);
    expect(panel.contorno?.bounds).toEqual([
      [0, 0],
      [1, 1],
    ]);
  });

  it("has no outline when the unit file is missing", async () => {
    const panel = await loadConservacaoUnidadePanel(
      new UcDatabaseFake().query,
      "261928",
      NO_GEODATA,
    );

    expect(panel.contorno).toBeNull();
  });

  // Sem o leitor, toda UC mostraria "sem dado" sem aviso nenhum, igual a um
  // GEODATA_DIR vazio. O parâmetro obrigatório faz o esquecimento não compilar.
  it("requires the outline reader", async () => {
    const query = new UcDatabaseFake().query;

    // @ts-expect-error a página precisa passar `readGeodataJson`.
    const load = () => loadConservacaoUnidadePanel(query, "261928");

    expect(typeof load).toBe("function");
  });

  it("keeps the tab when the outline fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const reader = new GeodataReaderFake(new Error("disk"));
    const panel = await loadConservacaoUnidadePanel(
      new UcDatabaseFake().query,
      "261928",
      reader.read,
    );

    expect(panel.unidade?.nome).toBe(ALDEIA_ROW.nm_uc);
    expect(panel.contorno).toBeNull();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining(
        '"event":"uc_contorno_unavailable","uc":"261928"',
      ),
    );
  });

  it("never reads an outline for an unknown code", async () => {
    const reader = new GeodataReaderFake(null);

    await loadConservacaoUnidadePanel(
      new UcDatabaseFake().query,
      "999",
      reader.read,
    );

    expect(reader.requested).toEqual([["vector", "ucs", "261928.geojson"]]);
  });
});

describe("emptyConservacaoUnidadePanel", () => {
  it("builds an empty panel for the error state", () => {
    expect(emptyConservacaoUnidadePanel("261928")).toEqual({
      filters: { uc: "261928" },
      opcoes: [],
      unidade: null,
      contorno: null,
    });
    expect(emptyConservacaoUnidadePanel(null).filters.uc).toBe("");
  });
});
