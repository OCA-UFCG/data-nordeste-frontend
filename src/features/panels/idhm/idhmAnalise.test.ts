import { describe, expect, it } from "vitest";
import { buildIdhmAnalise } from "@/features/panels/idhm/idhmAnalise";
import {
  emptyIdhmPanel,
  type IdhmPanelData,
} from "@/features/panels/idhm/idhmPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const FILTERS_2010: TerritorialFilters = {
  ano: 2010,
  area: "sudene",
  uf: ["PE"],
  mun: ["2611606"],
};

// Recife, conferido no banco gamma em 03/12/2026.
const RECIFE_2010: IdhmPanelData = {
  ...emptyIdhmPanel(FILTERS_2010),
  indicadores: {
    idhm: 0.772,
    educacao: 0.698,
    longevidade: 0.825,
    renda: 0.798,
    gini: 0.68,
    rendaPerCapita: 1144.26,
  },
  serie: [
    { ano: 1991, idhm: 0.576 },
    { ano: 2000, idhm: 0.66 },
    { ano: 2010, idhm: 0.772 },
  ],
};

const analyse = (data: IdhmPanelData) =>
  buildIdhmAnalise({ data, place: "Recife (PE)" });

describe("buildIdhmAnalise", () => {
  it("writes the Panorama with the components and the start of the series", () => {
    const [panorama] = analyse(RECIFE_2010)?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "O Índice de Desenvolvimento Humano Municipal (IDHM) de Recife (PE) foi de 0,772 em 2010. Entre os componentes, o índice foi de 0,798 na renda, de 0,825 na longevidade e de 0,698 na educação. Em 1991 (início da série), o IDHM havia sido de 0,576.",
    );
  });

  it("writes the Gini and the income per capita", () => {
    const [, desigualdade] = analyse(RECIFE_2010)?.blocks ?? [];

    expect(desigualdade.title).toBe("Desigualdade e renda");
    expect(desigualdade.text).toBe(
      "Complementarmente, em 2010, o Índice de Gini, que mensura o grau de desigualdade na distribuição da renda, foi de 0,68, enquanto a renda per capita foi de R$ 1.144,26. O Índice de Gini varia de 0 a 1, sendo que valores mais próximos de 0 indicam maior igualdade na distribuição da renda, enquanto valores mais próximos de 1 refletem maior concentração de renda.",
    );
  });

  it("drops the start of the series when 1991 is the selected census", () => {
    const data = {
      ...RECIFE_2010,
      filters: { ...RECIFE_2010.filters, ano: 1991 },
      indicadores: {
        idhm: 0.576,
        educacao: 0.409,
        longevidade: 0.676,
        renda: 0.692,
        gini: 0.67,
        rendaPerCapita: 594.62,
      },
    };
    const [panorama] = analyse(data)?.blocks ?? [];

    expect(panorama.text).not.toContain("início da série");
    expect(panorama.text).toContain("foi de 0,576 em 1991.");
  });

  it("keeps three decimals where the index ends in zero", () => {
    const data = {
      ...RECIFE_2010,
      filters: { ...RECIFE_2010.filters, ano: 2000 },
      indicadores: { ...RECIFE_2010.indicadores!, idhm: 0.66 },
    };

    expect(analyse(data)?.blocks[0].text).toContain("foi de 0,660 em 2000.");
  });

  it("drops the Gini block without Gini or income", () => {
    const data = {
      ...RECIFE_2010,
      indicadores: { ...RECIFE_2010.indicadores!, gini: null },
    };

    expect(analyse(data)?.blocks.map((block) => block.title)).toEqual([
      "Panorama",
    ]);
  });

  it("returns null without the IDHM", () => {
    expect(analyse(emptyIdhmPanel(FILTERS_2010))).toBeNull();
  });

  it("ends with the footnote from the municipality and census", () => {
    expect(analyse(RECIFE_2010)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Recife (PE) · 2010.",
    );
  });
});
