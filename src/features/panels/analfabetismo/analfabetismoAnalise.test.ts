import { describe, expect, it } from "vitest";
import { buildAnalfabetismoAnalise } from "@/features/panels/analfabetismo/analfabetismoAnalise";
import {
  emptyAnalfabetismoPanel,
  type AnalfabetismoPanelData,
} from "@/features/panels/analfabetismo/analfabetismoPanel";

// Nordeste e Fortaleza (CE), conferidos no gamma em 03/12/2026.
const NORDESTE_SERIE = [
  { ano: 2000, naoAlfabetizadas: 7_895_342, total: 31_772_107 },
  { ano: 2010, naoAlfabetizadas: 7_430_331, total: 38_976_219 },
  { ano: 2022, naoAlfabetizadas: 6_123_753, total: 43_104_757 },
];

const NORDESTE_2022: AnalfabetismoPanelData = {
  ...emptyAnalfabetismoPanel({ ano: 2022, area: "nordeste" }),
  mediaNacional: 7,
  resumo: {
    naoAlfabetizadas: 6_123_753,
    alfabetizadas: 36_981_004,
    total: 43_104_757,
    taxa: (100 * 6_123_753) / 43_104_757,
  },
  serie: NORDESTE_SERIE,
};

const FORTALEZA_2022: AnalfabetismoPanelData = {
  ...emptyAnalfabetismoPanel({
    ano: 2022,
    area: "nordeste",
    uf: ["CE"],
    mun: ["2304400"],
  }),
  mediaNacional: 7,
  resumo: {
    naoAlfabetizadas: 111_250,
    alfabetizadas: 1_868_143,
    total: 1_979_393,
    taxa: (100 * 111_250) / 1_979_393,
  },
  serie: [
    { ano: 2000, naoAlfabetizadas: 154_127, total: 1_504_684 },
    { ano: 2010, naoAlfabetizadas: 131_828, total: 1_898_476 },
    { ano: 2022, naoAlfabetizadas: 111_250, total: 1_979_393 },
  ],
};

const textsFor = (data: AnalfabetismoPanelData, place: string) =>
  buildAnalfabetismoAnalise({ data, place, placeFull: place })?.blocks.map(
    ({ text }) => text,
  ) ?? [];

const noAno = (
  data: AnalfabetismoPanelData,
  ano: number,
): AnalfabetismoPanelData => ({ ...data, filters: { ...data.filters, ano } });

describe("buildAnalfabetismoAnalise", () => {
  it("follows the data team's wording for one municipality", () => {
    expect(textsFor(FORTALEZA_2022, "Fortaleza (CE)")).toEqual([
      "No Censo de 2022, a população de 15 anos ou mais de Fortaleza (CE) foi de 1.979.393. O número de pessoas alfabetizadas foi de 1.868.143, e o de não alfabetizadas, de 111.250. A taxa de analfabetismo correspondente foi de 5,6%, ante uma média nacional de 7% no mesmo ano.",
      "No Censo de 2010 (edição anterior), a taxa de analfabetismo havia sido de 6,9%.",
    ]);
  });

  it("speaks of the selected recorte when it is not a single municipality", () => {
    const [panorama, comparacao] = textsFor(NORDESTE_2022, "Nordeste");

    expect(panorama).toBe(
      "No Censo de 2022, a população de 15 anos ou mais do recorte selecionado (Nordeste) foi de 43.104.757. O número de pessoas alfabetizadas foi de 36.981.004, e o de não alfabetizadas, de 6.123.753. A taxa de analfabetismo correspondente foi de 14,2%, ante uma média nacional de 7% no mesmo ano.",
    );
    expect(comparacao).toBe(
      "No Censo de 2010 (edição anterior), a taxa de analfabetismo havia sido de 19,1%.",
    );
  });

  it("compares 2010 with 2000", () => {
    const [, comparacao] = textsFor(noAno(NORDESTE_2022, 2010), "Nordeste");

    expect(comparacao).toBe(
      "No Censo de 2000 (edição anterior), a taxa de analfabetismo havia sido de 24,8%.",
    );
  });

  it("drops the comparison in 2000, the first census", () => {
    const analysis = buildAnalfabetismoAnalise({
      data: noAno(NORDESTE_2022, 2000),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analysis?.blocks.map(({ title }) => title)).toEqual(["Panorama"]);
  });

  it("leaves out the national average when the database has none", () => {
    const [panorama] = textsFor(
      { ...NORDESTE_2022, mediaNacional: null },
      "Nordeste",
    );

    expect(panorama).toMatch(/foi de 14,2%\.$/);
  });

  it("returns null without anyone aged 15 or more in the selection", () => {
    expect(
      buildAnalfabetismoAnalise({
        data: { ...NORDESTE_2022, resumo: null },
        place: "Nordeste",
        placeFull: "Nordeste",
      }),
    ).toBeNull();
  });

  it("puts the filters in the footnote", () => {
    expect(
      buildAnalfabetismoAnalise({
        data: NORDESTE_2022,
        place: "Nordeste",
        placeFull: "Todos os municípios do Nordeste",
      })?.footnote,
    ).toBe(
      "Texto gerado conforme os filtros aplicados: Todos os municípios do Nordeste · 2022.",
    );
  });
});
