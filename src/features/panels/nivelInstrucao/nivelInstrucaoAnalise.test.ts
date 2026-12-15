import { describe, expect, it } from "vitest";
import {
  buildNivelEtapaAnalise,
  buildNivelGeralAnalise,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoAnalise";
import {
  emptyNivelInstrucaoGeral,
  type NivelInstrucaoGeralData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import {
  emptyNivelInstrucaoSuperior,
  type NivelInstrucaoSuperiorData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// Nordeste e Salvador (BA) em 2022, conferidos no gamma em 07/12/2026.
const NORDESTE: TerritorialFilters = { ano: 2022, area: "nordeste" };
const SALVADOR: TerritorialFilters = {
  ...NORDESTE,
  uf: ["BA"],
  mun: ["2927408"],
};

const GERAL_NORDESTE: NivelInstrucaoGeralData = {
  ...emptyNivelInstrucaoGeral(NORDESTE),
  niveis: [
    {
      key: "sem",
      label: "Fundamental incompleto",
      total: 15410166,
      pct: 44.6295,
    },
    {
      key: "fund",
      label: "Fundamental completo",
      total: 4415858,
      pct: 12.7888,
    },
    { key: "medio", label: "Médio completo", total: 10208364, pct: 29.5645 },
    { key: "sup", label: "Superior completo", total: 4494747, pct: 13.0173 },
  ],
  sexo: [
    {
      sexo: "Homens",
      niveis: { sem: 7896667, fund: 2125303, medio: 4534953, sup: 1652930 },
    },
    {
      sexo: "Mulheres",
      niveis: { sem: 7513499, fund: 2290555, medio: 5673411, sup: 2841817 },
    },
  ],
};

const SUPERIOR_NORDESTE: NivelInstrucaoSuperiorData = {
  ...emptyNivelInstrucaoSuperior(NORDESTE),
  resumo: { adultos: 4494747, total: 34529135, pct: 13.0173 },
  serie: [
    { ano: 2000, adultos: 779993 },
    { ano: 2010, adultos: 2040531 },
    { ano: 2022, adultos: 4494747 },
  ],
};

const textsOf = (analysis: { blocks: { text?: string }[] } | null) =>
  analysis?.blocks.map(({ text }) => text) ?? [];

describe("buildNivelGeralAnalise", () => {
  it("follows the prototype wording for the selected recorte", () => {
    const analysis = buildNivelGeralAnalise({
      data: GERAL_NORDESTE,
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(textsOf(analysis)).toEqual([
      "Em 2022, 44,6% dos adultos do recorte selecionado (Nordeste) não tinham concluído o ensino fundamental. Outros 29,6% tinham o ensino médio completo e 13%, o superior.",
      "As mulheres eram 2,8 milhões entre os adultos com superior completo, contra 1,7 milhão de homens.",
    ]);
    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2022.",
    );
  });

  it("names a single municipality", () => {
    const [panorama] = textsOf(
      buildNivelGeralAnalise({
        data: { ...GERAL_NORDESTE, filters: SALVADOR },
        place: "Salvador (BA)",
        placeFull: "Salvador (BA)",
      }),
    );

    expect(panorama).toContain("dos adultos de Salvador (BA) não tinham");
  });

  it("returns null without adults", () => {
    const data = emptyNivelInstrucaoGeral(NORDESTE);

    expect(
      buildNivelGeralAnalise({
        data,
        place: "Nordeste",
        placeFull: "Nordeste",
      }),
    ).toBeNull();
  });
});

describe("buildNivelEtapaAnalise", () => {
  const build = (data: NivelInstrucaoSuperiorData, place = "Nordeste") =>
    buildNivelEtapaAnalise({ data, place, placeFull: place }, "sup");

  it("follows the prototype wording with the earlier censuses", () => {
    expect(textsOf(build(SUPERIOR_NORDESTE))).toEqual([
      "Em 2022, o recorte selecionado (Nordeste) tinha 4.494.747 adultos com ensino superior completo, ou 13% do total.",
      "Eram 780,0 mil em 2000 e 2,0 milhões em 2010.",
    ]);
  });

  // Feedback do nível de instrução (12/2026), item 4.
  it("titles the earlier censuses block Comparativo censitário", () => {
    expect(build(SUPERIOR_NORDESTE)?.blocks.map(({ title }) => title)).toEqual([
      "Panorama",
      "Comparativo censitário",
    ]);
  });

  it("only mentions the censuses before the chosen year", () => {
    const em2010 = {
      ...SUPERIOR_NORDESTE,
      filters: { ...NORDESTE, ano: 2010 },
    };
    const em2000 = {
      ...SUPERIOR_NORDESTE,
      filters: { ...NORDESTE, ano: 2000 },
    };

    expect(textsOf(build(em2010))[1]).toBe("Eram 780,0 mil em 2000.");
    expect(textsOf(build(em2000))).toHaveLength(1);
  });

  it("names a single municipality as the subject", () => {
    const data = { ...SUPERIOR_NORDESTE, filters: SALVADOR };

    expect(textsOf(build(data, "Salvador (BA)"))[0]).toMatch(
      /^Em 2022, Salvador \(BA\) tinha /,
    );
  });

  it("returns null without adults", () => {
    expect(build(emptyNivelInstrucaoSuperior(NORDESTE))).toBeNull();
  });

  it("names the adults of the chosen level", () => {
    const medio = {
      ...SUPERIOR_NORDESTE,
      resumo: { adultos: 10208364, total: 34529135, pct: 29.5645 },
    };
    const analysis = buildNivelEtapaAnalise(
      { data: medio, place: "Nordeste", placeFull: "Nordeste" },
      "medio",
    );

    expect(textsOf(analysis)[0]).toBe(
      "Em 2022, o recorte selecionado (Nordeste) tinha 10.208.364 adultos com ensino médio completo, ou 29,6% do total.",
    );
  });
});
