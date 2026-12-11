import { describe, expect, it } from "vitest";
import { getBucket } from "@/features/panels/choropleth";
import {
  DEMOGRAFIA_PORTES,
  DEMOGRAFIA_YEAR_RANGE,
  emptyDemografiaPanel,
  loadDemografiaPanel,
  populacaoPorMunicipio,
} from "@/features/panels/demografia/demografiaPanel";
import { parseTerritorialFilters } from "@/features/panels/territorialFilters";

type RecordedQuery = { sql: string; params: unknown[] };

class DemografiaDatabaseFake {
  readonly calls: RecordedQuery[] = [];

  // Municípios com linha em cada censo, pela ordem 2000, 2010, 2022.
  constructor(private readonly municipiosPorCenso = [1794, 1794, 1794]) {}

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
        { sigla_uf: "PB", estado_uf: "Paraíba" },
      ];
    }
    if (sql.includes("municipio_uf FROM")) {
      return [
        { cd_mun: "2304400", municipio_uf: "Fortaleza (CE)" },
        { cd_mun: "2504009", municipio_uf: "Campina Grande (PB)" },
      ];
    }
    if (sql.includes("GROUP BY ano")) {
      const [m2000, m2010, m2022] = this.municipiosPorCenso;

      return [
        { ano: 2000, municipios: String(m2000) },
        { ano: 2010, municipios: String(m2010) },
        {
          ano: 2022,
          municipios: String(m2022),
          mulher: "28240713",
          homem: "26417802",
          parda: "32559846",
          branca: "14571557",
          preta: "7127018",
          indigena: "327725",
          amarela: "68749",
        },
      ];
    }

    return [];
  }
}

describe("loadDemografiaPanel", () => {
  it("keeps sex totals and lists race groups alphabetically", async () => {
    const db = new DemografiaDatabaseFake();
    const panel = await loadDemografiaPanel(db.query, {
      ano: 2022,
      area: "nordeste",
    });

    expect(panel.sexo).toEqual({ mulheres: 28240713, homens: 26417802 });
    expect(panel.corRaca.map((item) => item.label)).toEqual([
      "Amarela",
      "Branca",
      "Indígena",
      "Parda",
      "Preta",
    ]);
  });

  it("flags the census that misses municipalities of the selection", async () => {
    // Nordeste no gamma (04/12/2026): 7 municípios sem linha em 2000.
    const incompleto = new DemografiaDatabaseFake([1787, 1794, 1794]);
    const completo = new DemografiaDatabaseFake();
    const filters = { ano: 2022, area: "nordeste" } as const;

    expect(
      (await loadDemografiaPanel(incompleto.query, filters)).censosIncompletos,
    ).toEqual([2000]);
    expect(
      (await loadDemografiaPanel(completo.query, filters)).censosIncompletos,
    ).toEqual([]);
  });

  it("maps the census area columns and binds several places with = ANY", async () => {
    const db = new DemografiaDatabaseFake();

    await loadDemografiaPanel(db.query, {
      ano: 2010,
      area: "semiarido",
      uf: ["CE", "PB"],
      mun: ["2304400", "2504009"],
    });
    const serie = db.callFor("GROUP BY ano");

    expect(serie.sql).toContain("semi_21 AS semiarido");
    expect(serie.sql).toContain(
      "semiarido = 'Sim' AND sigla_uf = ANY($1) AND cd_mun = ANY($2)",
    );
    expect(serie.params).toEqual([
      ["CE", "PB"],
      ["2304400", "2504009"],
    ]);
    expect(db.callFor("GROUP BY cd_mun").params).toEqual([2010, ["CE", "PB"]]);
  });
});

describe("census years", () => {
  it("accept only 2000, 2010 and 2022", () => {
    const parse = (ano: string) =>
      parseTerritorialFilters({ ano }, DEMOGRAFIA_YEAR_RANGE).ano;

    expect(parse("2010")).toBe(2010);
    expect(parse("2015")).toBe(2022);
  });
});

describe("populacaoPorMunicipio", () => {
  const regions = [
    { code: "1", name: "Recife", uf: "PE", value: 1_488_920 },
    { code: "2", name: "Fortaleza", uf: "CE", value: 2_428_708 },
    { code: "3", name: "Crato", uf: "CE", value: 131_050 },
  ];

  // A versão Power BI ainda filtra pelo Município.
  it("keeps the chosen municipalities, most populous first, with their state", () => {
    expect(populacaoPorMunicipio(regions, ["1", "2"])).toEqual([
      { code: "2", label: "Fortaleza (CE)", value: 2_428_708 },
      { code: "1", label: "Recife (PE)", value: 1_488_920 },
    ]);
  });

  it("ranks every municipality of the map, most populous first, with their state", () => {
    expect(populacaoPorMunicipio(regions)).toEqual([
      { code: "2", label: "Fortaleza (CE)", value: 2_428_708 },
      { code: "1", label: "Recife (PE)", value: 1_488_920 },
      { code: "3", label: "Crato (CE)", value: 131_050 },
    ]);
  });
});

describe("emptyDemografiaPanel", () => {
  it("keeps the requested filters and leaves every list empty", () => {
    const filters = { ano: 2010, area: "semiarido" as const, uf: ["PE"] };
    const panel = emptyDemografiaPanel(filters);

    expect(panel.filters).toEqual(filters);
    expect(panel.serie).toEqual([]);
    expect(panel.mapa).toEqual([]);
    expect(panel.ufs).toEqual([]);
    expect(panel.corRacaAnterior).toBeNull();
    expect(panel.sexo).toEqual({ mulheres: 0, homens: 0 });
  });
});

describe("DEMOGRAFIA_PORTES", () => {
  it("keeps the database thresholds and their labels", () => {
    expect(
      DEMOGRAFIA_PORTES.map(({ max, label, texto }) => ({ max, label, texto })),
    ).toEqual([
      {
        max: 50_001,
        label: "Pequeno",
        texto: "Pequeno porte (até 50 mil hab.)",
      },
      {
        max: 100_001,
        label: "Médio",
        texto: "Médio porte (50 mil - 100 mil hab.)",
      },
      {
        max: Infinity,
        label: "Grande",
        texto: "Grande porte (acima de 100 mil hab.)",
      },
    ]);
  });

  it("puts each threshold in the lower size, as the database view does", () => {
    const porte = (populacao: number) =>
      getBucket(DEMOGRAFIA_PORTES, populacao).label;

    expect([50_000, 50_001, 100_000, 100_001].map(porte)).toEqual([
      "Pequeno",
      "Médio",
      "Médio",
      "Grande",
    ]);
  });
});
