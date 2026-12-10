import { describe, expect, it } from "vitest";
import {
  buildDemografiaAnalise,
  describeCorRaca,
  municipiosPorPorte,
  formatShare,
} from "@/features/panels/demografia/demografiaAnalise";

const corRaca = (values: number[]) =>
  ["Amarela", "Branca", "Indígena", "Parda", "Preta"].map((label, index) => ({
    label,
    value: values[index],
  }));

const NORDESTE_2022 = corRaca([
  68_749, 14_571_557, 327_725, 32_559_846, 7_127_018,
]);
const NORDESTE_2010 = corRaca([
  631_009, 15_627_710, 208_691, 31_554_475, 5_058_802,
]);

describe("describeCorRaca", () => {
  it("names the two largest groups and the biggest rise and fall since the previous census", () => {
    expect(
      describeCorRaca(NORDESTE_2022, { ano: 2010, corRaca: NORDESTE_2010 }),
    ).toEqual([
      "A população se autodeclara majoritariamente Parda (59,6%), seguida por Branca (26,7%).",
      "Em comparação com 2010, houve um aumento de 57,0% na cor ou raça Indígena. Enquanto Amarela apresentou uma redução de 89,1%.",
    ]);
  });

  it("says when there is no previous census and drops the fall when nothing fell", () => {
    expect(describeCorRaca(NORDESTE_2010, null)[1]).toBe(
      "Não há ano anterior para comparação.",
    );
    expect(
      describeCorRaca(corRaca([2, 2, 2, 2, 2]), {
        ano: 2000,
        corRaca: corRaca([1, 2, 2, 2, 2]),
      })[1],
    ).toBe(
      "Em comparação com 2000, houve um aumento de 100,0% na cor ou raça Amarela.",
    );
  });
});

describe("municipiosPorPorte", () => {
  it("groups the municipalities by size, keeping empty sizes", () => {
    const grupos = municipiosPorPorte([
      { code: "2504009", label: "Campina Grande (PB)", value: 419_379 },
      { code: "2516201", label: "Sousa (PB)", value: 67_259 },
      { code: "2515302", label: "Sapé (PB)", value: 51_306 },
    ]);

    expect(
      grupos.map(({ porte, codes }) => [porte.label, codes.length]),
    ).toEqual([
      ["Pequeno", 0],
      ["Médio", 2],
      ["Grande", 1],
    ]);
  });
});

describe("formatShare", () => {
  it("formats the share of the total with one decimal, 0% without total", () => {
    expect(formatShare(28_240_713, 54_658_515)).toBe("51,7%");
    expect(formatShare(5, 0)).toBe("0,0%");
  });
});

describe("buildDemografiaAnalise", () => {
  // Gamma, 04/12/2026 (vw_demografia_geral = final_demografia, 0 diferenças).
  const serie = (values: [number, number, number]) =>
    ["2000", "2010", "2022"].map((label, index) => ({
      label,
      value: values[index],
    }));
  const PERNAMBUCO = {
    serie: serie([7_918_344, 8_796_448, 9_058_931]),
    censosIncompletos: [],
    filters: { ano: 2022, area: "nordeste" as const, uf: ["PE"] },
  };

  it("follows the model for one municipality", () => {
    const analise = buildDemografiaAnalise({
      data: {
        serie: serie([88_320, 104_047, 106_550]),
        censosIncompletos: [],
        filters: { ano: 2010, area: "nordeste", mun: ["2100055"] },
      },
      place: "Açailândia (MA)",
      placeFull: "Nordeste · Açailândia (MA)",
    });

    expect(analise?.blocks).toEqual([
      {
        title: "Panorama",
        text: "No Censo de 2022, a população residente de Açailândia (MA) foi de 106.550. Nos censos anteriores, o total registrado foi de 104.047 em 2010 e de 88.320 em 2000.",
      },
      {
        title: "Trajetória da população",
        text: "Os três censos permitem acompanhar a trajetória da população residente ao longo de duas décadas, constituindo uma das bases de informação para o planejamento de serviços e de políticas públicas.",
      },
    ]);
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · Açailândia (MA).",
    );
  });

  it("names a larger selection as the selected area", () => {
    const analise = buildDemografiaAnalise({
      data: PERNAMBUCO,
      place: "Pernambuco",
      placeFull: "Nordeste · Pernambuco",
    });

    expect(analise?.blocks[0].text).toBe(
      "No Censo de 2022, a população residente do recorte selecionado (Pernambuco) foi de 9.058.931. Nos censos anteriores, o total registrado foi de 8.796.448 em 2010 e de 7.918.344 em 2000.",
    );
  });

  it("drops 2000 when municipalities of the selection were created later", () => {
    const analise = buildDemografiaAnalise({
      data: {
        serie: serie([47_741_711, 53_081_950, 54_658_515]),
        censosIncompletos: [2000],
        filters: { ano: 2022, area: "nordeste" },
      },
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise?.blocks.map((block) => block.text)).toEqual([
      "No Censo de 2022, a população residente do recorte selecionado (Nordeste) foi de 54.658.515. No censo anterior, o total registrado foi de 53.081.950 em 2010.",
      "Os dois censos permitem acompanhar a trajetória da população residente ao longo de pouco mais de uma década, constituindo uma das bases de informação para o planejamento de serviços e de políticas públicas.",
    ]);
  });

  it("keeps only 2022 for a municipality without earlier censuses", () => {
    const analise = buildDemografiaAnalise({
      data: { ...PERNAMBUCO, serie: [{ label: "2022", value: 9_058_931 }] },
      place: "Pernambuco",
      placeFull: "Nordeste · Pernambuco",
    });

    expect(analise?.blocks).toHaveLength(1);
    expect(analise?.blocks[0].text).toBe(
      "No Censo de 2022, a população residente do recorte selecionado (Pernambuco) foi de 9.058.931.",
    );
  });

  it("has no text without the 2022 census", () => {
    const analise = buildDemografiaAnalise({
      data: { ...PERNAMBUCO, serie: [] },
      place: "Pernambuco",
      placeFull: "Nordeste · Pernambuco",
    });

    expect(analise).toBeNull();
  });
});
