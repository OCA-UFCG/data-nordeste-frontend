import { describe, expect, it } from "vitest";
import { buildEsgotamentoAnalise } from "@/features/panels/esgotamento/esgotamentoAnalise";
import {
  emptyEsgotamentoPanel,
  type EsgotamentoPanelData,
} from "@/features/panels/esgotamento/esgotamentoPanel";

// Nordeste e João Pessoa (PB), conferidos no banco gamma em 04/12/2026.
const FILTERS_2022 = { ano: 2022, area: "nordeste" } as const;

const NORDESTE_2022: EsgotamentoPanelData = {
  ...emptyEsgotamentoPanel(FILTERS_2022),
  resumo: {
    total: 18794816,
    rede: 7553855,
    septica: 3632237,
    rudimentar: 6267753,
    vala: 437956,
    rio: 320821,
    outra: 296805,
    semBanheiro: 285389,
  },
};

const JOAO_PESSOA_2000: EsgotamentoPanelData = {
  ...emptyEsgotamentoPanel({ ...FILTERS_2022, ano: 2000, mun: ["2507507"] }),
  resumo: {
    total: 151729,
    rede: 66234,
    septica: 26149,
    rudimentar: 0,
    vala: 0,
    rio: 0,
    outra: 57439,
    semBanheiro: 1907,
  },
};

const analyse = (data: EsgotamentoPanelData, place = "Nordeste") =>
  buildEsgotamentoAnalise({ data, place, placeFull: place });

describe("buildEsgotamentoAnalise", () => {
  it("writes the households by type with the template text", () => {
    const [panorama] = analyse(NORDESTE_2022)?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "No Censo de 2022, o número de domicílios particulares permanentes ocupados no recorte selecionado (Nordeste) foi de 18.794.816. O número de domicílios ligados à rede geral ou pluvial foi de 7.553.855 (40,2%), o com fossa séptica ou fossa filtro, de 3.632.237 (19,3%), e o com fossa rudimentar ou buraco, de 6.267.753 (33,3%).",
    );
  });

  it("writes the households without a bathroom", () => {
    const [, semBanheiro] = analyse(NORDESTE_2022)?.blocks ?? [];

    expect(semBanheiro.text).toBe(
      "O número de domicílios sem banheiro e/ou sanitário foi de 285.389 (1,5%).",
    );
  });

  it("names a single municipality like the template", () => {
    const [panorama] =
      analyse(JOAO_PESSOA_2000, "João Pessoa (PB)")?.blocks ?? [];

    expect(panorama.text).toContain(
      "No Censo de 2000, o número de domicílios particulares permanentes ocupados em João Pessoa (PB) foi de 151.729.",
    );
  });

  it("explains that 2000 has no separate rudimentary cesspit", () => {
    const [panorama] =
      analyse(JOAO_PESSOA_2000, "João Pessoa (PB)")?.blocks ?? [];

    expect(panorama.text).toContain(
      "de 26.149 (17,2%), e a fossa rudimentar ou buraco não aparece separada neste censo (está somada em outra forma).",
    );
  });

  it("keeps the recorte wording with several municipalities", () => {
    const data = {
      ...NORDESTE_2022,
      filters: { ...FILTERS_2022, mun: ["2507507", "2504009"] },
    };
    const [panorama] = analyse(data, "2 municípios (PB)")?.blocks ?? [];

    expect(panorama.text).toContain(
      "no recorte selecionado (2 municípios (PB))",
    );
  });

  it("names the filters in the footnote", () => {
    expect(analyse(NORDESTE_2022)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2022.",
    );
  });

  it("returns null without households in the selection", () => {
    expect(analyse(emptyEsgotamentoPanel(FILTERS_2022))).toBeNull();
  });
});
