import { describe, expect, it } from "vitest";
import { buildCisternasAnalise } from "@/features/panels/cisternas/cisternasAnalise";
import {
  emptyCisternasPanel,
  type CisternasPanelData,
} from "@/features/panels/cisternas/cisternasPanel";

const FILTERS_2026 = { ano: 2026, area: "nordeste" } as const;

const SERIE_2026 = [
  { ano: 2010, total: 356056 },
  { ano: 2020, total: 1160120 },
  { ano: 2021, total: 1164478 },
  { ano: 2022, total: 1170515 },
  { ano: 2023, total: 1175007 },
  { ano: 2024, total: 1220042 },
  { ano: 2025, total: 1267839 },
  { ano: 2026, total: 1278849 },
];

const NORDESTE_2026: CisternasPanelData = {
  ...emptyCisternasPanel(FILTERS_2026),
  resumo: {
    total: 1278849,
    abastecimento: 1108343,
    producao: 162612,
    escolares: 7894,
  },
  serie: SERIE_2026,
};

const analyse = (data: CisternasPanelData) =>
  buildCisternasAnalise({ data, place: "Nordeste", placeFull: "Nordeste" });

describe("buildCisternasAnalise", () => {
  it("writes the Panorama with the largest use share", () => {
    const [panorama] = analyse(NORDESTE_2026)?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "O recorte selecionado (Nordeste) soma 1,28 milhão de cisternas entregues. A maior parte, 86,7%, é para abastecimento humano (1ª água).",
    );
  });

  it("writes the Evolução through 2020 to the selected year", () => {
    const [, evolucao] = analyse(NORDESTE_2026)?.blocks ?? [];

    expect(evolucao.title).toBe("Evolução");
    expect(evolucao.text).toBe(
      "O total acumulado passou de 356 mil em 2010 para 1,16 milhão em 2020 e chegou a 1,28 milhão em 2026.",
    );
  });

  it("uses two points when the selected year is 2020", () => {
    const data = {
      ...NORDESTE_2026,
      filters: { ...NORDESTE_2026.filters, ano: 2020 },
      serie: SERIE_2026.slice(0, 2),
    };
    const [, evolucao] = analyse(data)?.blocks ?? [];

    expect(evolucao.text).toBe(
      "O total acumulado passou de 356 mil em 2010 para 1,16 milhão em 2020.",
    );
  });

  it("skips the Evolução with a single year in the series", () => {
    const data = {
      ...NORDESTE_2026,
      filters: { ...NORDESTE_2026.filters, ano: 2010 },
      serie: SERIE_2026.slice(0, 1),
    };

    expect(analyse(data)?.blocks.map((block) => block.title)).toEqual([
      "Panorama",
    ]);
  });

  it("returns null without resumo or with total 0", () => {
    expect(analyse(emptyCisternasPanel(FILTERS_2026))).toBeNull();
    expect(
      analyse({
        ...NORDESTE_2026,
        resumo: { total: 0, abastecimento: 0, producao: 0, escolares: 0 },
      }),
    ).toBeNull();
  });

  it("names atividades escolares when it is the largest use", () => {
    const data = {
      ...NORDESTE_2026,
      resumo: { total: 100, abastecimento: 10, producao: 20, escolares: 70 },
    };
    const [panorama] = analyse(data)?.blocks ?? [];

    expect(panorama.text).toContain("é para atividades escolares.");
    expect(panorama.text).toContain("A maior parte, 70,0%");
  });

  it("names irrigação and dessedentação when producao is the largest use", () => {
    const data = {
      ...NORDESTE_2026,
      resumo: { total: 100, abastecimento: 10, producao: 80, escolares: 10 },
    };
    const [panorama] = analyse(data)?.blocks ?? [];

    expect(panorama.text).toContain(
      "é para irrigação e dessedentação de animais (2ª água).",
    );
  });

  it("formats the extenso with the prototype precision", () => {
    const text = (total: number) =>
      analyse({
        ...NORDESTE_2026,
        resumo: { total, abastecimento: total, producao: 0, escolares: 0 },
      })?.blocks[0].text;

    expect(text(999)).toContain("soma 999 de cisternas");
    expect(text(7894)).toContain("soma 8 mil de cisternas");
    expect(text(2500000)).toContain("soma 2,50 milhões de cisternas");
  });

  it("ends with the footnote from the full place and year", () => {
    expect(analyse(NORDESTE_2026)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2026.",
    );
  });
});
