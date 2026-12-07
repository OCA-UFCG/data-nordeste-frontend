import { describe, expect, it } from "vitest";
import { buildLixoAnalise } from "@/features/panels/lixo/lixoAnalise";
import { toLixoContagem } from "@/features/panels/lixo/lixoPanel";

// Nordeste e Santa Luzia (MA), conferidos no banco gamma em 04/12/2026.
const FILTERS_2022 = { ano: 2022, area: "nordeste" } as const;

const NORDESTE_2022 = {
  filters: FILTERS_2022,
  totais: toLixoContagem({
    total: 18_794_816,
    coletado: 14_023_339,
    cacamba: 1_632_191,
    queimado: 2_748_740,
    enterrado: 52_366,
    jogado: 279_630,
    outro: 58_550,
  }),
};

// O exemplo do modelo. Só os destinos do texto; os outros não entram nele.
const SANTA_LUZIA_2022 = {
  filters: { ...FILTERS_2022, mun: ["2110005"] },
  totais: toLixoContagem({
    total: 17_039,
    coletado: 10_262,
    cacamba: 1_328,
    queimado: 4_864,
    enterrado: null,
    jogado: null,
    outro: null,
  }),
};

type LixoAnaliseData = Parameters<typeof buildLixoAnalise>[0]["data"];

const analyse = (data: LixoAnaliseData, place = "Nordeste") =>
  buildLixoAnalise({ data, place, placeFull: place });

describe("buildLixoAnalise", () => {
  it("writes the template example with one decimal place", () => {
    const [panorama, queimado] =
      analyse(SANTA_LUZIA_2022, "Santa Luzia (MA)")?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "No Censo de 2022, o número de domicílios particulares permanentes ocupados em Santa Luzia (MA) foi de 17.039. O número de domicílios com lixo coletado por serviço de limpeza foi de 10.262 (60,2%), e o com lixo depositado em caçamba de serviço de limpeza, de 1.328 (7,8%). Em conjunto, a cobertura de coleta alcançou 68,0% dos domicílios.",
    );
    expect(queimado.text).toBe(
      "O número de domicílios que queimam o lixo na propriedade foi de 4.864 (28,5%).",
    );
  });

  it("uses the recorte wording outside a single municipality", () => {
    const [panorama] = analyse(NORDESTE_2022)?.blocks ?? [];

    expect(panorama.text).toContain(
      "ocupados no recorte selecionado (Nordeste) foi de 18.794.816.",
    );
    expect(panorama.text).toContain("a cobertura de coleta alcançou 83,3%");
  });

  it("keeps the recorte wording with several municipalities", () => {
    const data = {
      ...NORDESTE_2022,
      filters: { ...FILTERS_2022, mun: ["2110005", "2111300"] },
    };
    const [panorama] = analyse(data, "2 municípios (MA)")?.blocks ?? [];

    expect(panorama.text).toContain(
      "no recorte selecionado (2 municípios (MA))",
    );
  });

  it("names the filters in the footnote", () => {
    expect(analyse(NORDESTE_2022)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2022.",
    );
  });

  it("returns null without households", () => {
    expect(
      analyse({ filters: FILTERS_2022, totais: toLixoContagem() }),
    ).toBeNull();
  });
});
