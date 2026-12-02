import { describe, expect, it } from "vitest";
import {
  emptyUcUnidadePanel,
  loadUcUnidadePanel,
} from "@/features/panels/ucs/ucUnidadePanel";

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

describe("loadUcUnidadePanel", () => {
  it("sorts the options in pt-BR", async () => {
    const panel = await loadUcUnidadePanel(new UcDatabaseFake().query, null);

    expect(panel.opcoes.map((option) => option.nome)).toEqual([
      "Área de Proteção Ambiental Aldeia-Beberibe",
      "Arie Mangue de Santa Teresa",
      "Reserva Biológica Guaribas",
    ]);
  });

  it("loads the requested unit with numbers parsed", async () => {
    const database = new UcDatabaseFake();
    const panel = await loadUcUnidadePanel(database.query, "261928");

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
      const panel = await loadUcUnidadePanel(database.query, uc);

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
    const panel = await loadUcUnidadePanel(
      new UcDatabaseFake(OPTION_ROWS, unit).query,
      "261928",
    );

    expect(panel.unidade).toMatchObject({
      popTotal: null,
      popIndigena: null,
      popQuilombola: null,
    });
  });

  it("skips the unit query without options", async () => {
    const database = new UcDatabaseFake([]);
    const panel = await loadUcUnidadePanel(database.query, "261928");

    expect(panel.unidade).toBeNull();
    expect(panel.filters.uc).toBe("");
    expect(database.calls).toHaveLength(1);
  });
});

describe("emptyUcUnidadePanel", () => {
  it("builds an empty panel for the error state", () => {
    expect(emptyUcUnidadePanel("261928")).toEqual({
      filters: { uc: "261928" },
      opcoes: [],
      unidade: null,
    });
    expect(emptyUcUnidadePanel(null).filters.uc).toBe("");
  });
});
