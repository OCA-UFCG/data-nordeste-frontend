import { describe, expect, it } from "vitest";
import { buildCisternasAnalise } from "@/features/panels/cisternas/cisternasAnalise";
import {
  emptyCisternasPanel,
  type CisternasPanelData,
} from "@/features/panels/cisternas/cisternasPanel";

// Nordeste em 2025, conferido no banco gamma em 03/12/2026.
const FILTERS_2025 = { ano: 2025, area: "nordeste" } as const;

const NORDESTE_2025: CisternasPanelData = {
  ...emptyCisternasPanel(FILTERS_2025),
  resumo: {
    total: 1267839,
    abastecimento: 1097856,
    abastecimentoMds: 973878,
    abastecimentoOutros: 123978,
    producao: 162165,
    escolares: 7818,
  },
  mesReferencia: 12,
};

const analyse = (data: CisternasPanelData, place = "Nordeste") =>
  buildCisternasAnalise({ data, place, placeFull: place });

describe("buildCisternasAnalise", () => {
  it("writes the uses of the selection with the template text", () => {
    const [panorama] = analyse(NORDESTE_2025)?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "Até 2025, o número acumulado de cisternas e outras tecnologias sociais de acesso à água para consumo humano (1ª água) no recorte selecionado (Nordeste) foi de 1.097.856, sendo 973.878 implementadas pelo MDS e 123.978 por parceiros. O número de tecnologias para produção de alimentos e dessedentação animal (2ª água) foi de 162.165, e o de cisternas em escolas públicas rurais, de 7.818.",
    );
  });

  it("writes the accumulated total", () => {
    const [, total] = analyse(NORDESTE_2025)?.blocks ?? [];

    expect(total.title).toBe("Total acumulado");
    expect(total.text).toBe(
      "No total, o número acumulado de tecnologias sociais de acesso à água foi de 1.267.839.",
    );
  });

  it("names a single municipality like the template", () => {
    const data = {
      ...NORDESTE_2025,
      filters: { ...FILTERS_2025, mun: ["2303709"] },
    };
    const [panorama] = analyse(data, "Caucaia (CE)")?.blocks ?? [];

    expect(panorama.text).toContain("(1ª água) em Caucaia (CE) foi de");
  });

  it("keeps the recorte wording with several municipalities", () => {
    const data = {
      ...NORDESTE_2025,
      filters: { ...FILTERS_2025, mun: ["2303709", "2304400"] },
    };
    const [panorama] = analyse(data, "2 municípios (CE)")?.blocks ?? [];

    expect(panorama.text).toContain(
      "no recorte selecionado (2 municípios (CE))",
    );
  });

  it("names the last loaded month in a partial year", () => {
    const data = {
      ...NORDESTE_2025,
      filters: { ...FILTERS_2025, ano: 2026 },
      mesReferencia: 4,
    };
    const [panorama] = analyse(data)?.blocks ?? [];

    expect(panorama.text).toMatch(/^Até abril de 2026, /);
  });

  it("returns null without cisterns in the selection", () => {
    expect(analyse(emptyCisternasPanel(FILTERS_2025))).toBeNull();
  });

  it("ends with the footnote from the full place and year", () => {
    expect(analyse(NORDESTE_2025)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2025.",
    );
  });
});
