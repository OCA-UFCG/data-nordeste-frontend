import { describe, expect, it } from "vitest";
import { buildConservacaoAnalise } from "@/features/panels/conservacao/conservacaoAnalise";
import {
  emptyConservacaoPanel,
  type ConservacaoPanelData,
} from "@/features/panels/conservacao/conservacaoPanel";

// Nordeste e Bonito de Minas (MG), conferidos no banco gamma em 06/12/2026.
const NORDESTE: ConservacaoPanelData = {
  ...emptyConservacaoPanel({ ano: 0, area: "nordeste" }),
  resumo: { total: 738, areaHa: 25058850.15 },
  manejo: { integral: 168, sustentavel: 570 },
  plano: { sim: 140, nao: 473, semInfo: 125 },
};

// O exemplo do modelo vinha de uma prévia com 3 das 4 UCs do município; o
// banco completo tem também o Parque Estadual Veredas do Peruaçu.
const BONITO_DE_MINAS: ConservacaoPanelData = {
  ...emptyConservacaoPanel({ ano: 0, area: "sudene", mun: ["3108255"] }),
  resumo: { total: 4, areaHa: 1 },
  manejo: { integral: 1, sustentavel: 3 },
  plano: { sim: 2, nao: 2, semInfo: 0 },
  nomes: [
    "Área de Proteção Ambiental Bacia do Rio Pandeiros",
    "Área de Proteção Ambiental Cavernas do Peruaçu",
    "Área de Proteção Ambiental Cochá e Gibão",
    "Parque Estadual Veredas do Peruaçu",
  ],
};

const analyse = (data: ConservacaoPanelData, place = "Nordeste") =>
  buildConservacaoAnalise({ data, place, placeFull: place });

describe("buildConservacaoAnalise", () => {
  it("writes a single municipality with the UC names, like the template", () => {
    const [panorama] =
      analyse(BONITO_DE_MINAS, "Bonito de Minas (MG)")?.blocks ?? [];

    expect(panorama.title).toBe("Panorama");
    expect(panorama.text).toBe(
      "Número de unidades de conservação com área em Bonito de Minas (MG): 4 (Área de Proteção Ambiental Bacia do Rio Pandeiros, Área de Proteção Ambiental Cavernas do Peruaçu, Área de Proteção Ambiental Cochá e Gibão e Parque Estadual Veredas do Peruaçu). Por grupo de manejo, o número foi de 3 em uso sustentável e de 1 em proteção integral.",
    );
  });

  it("writes only the count for larger selections", () => {
    const [panorama] = analyse(NORDESTE)?.blocks ?? [];

    expect(panorama.text).toBe(
      "Número de unidades de conservação com área no recorte selecionado (Nordeste): 738. Por grupo de manejo, o número foi de 570 em uso sustentável e de 168 em proteção integral.",
    );
  });

  it("writes the management plan counts", () => {
    const [, plano] = analyse(NORDESTE)?.blocks ?? [];

    expect(plano.title).toBe("Plano de manejo");
    expect(plano.text).toBe(
      "Quanto ao plano de manejo, o número de unidades foi de 140 com plano, 473 sem plano e 125 sem informação no cadastro.",
    );
  });

  it("names the filters in the footnote, with the sphere when chosen", () => {
    const filters = {
      ...NORDESTE.filters,
      anos: [2010],
      esfera: "Federal" as const,
    };

    expect(analyse(NORDESTE)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · todos os anos.",
    );
    expect(analyse({ ...NORDESTE, filters })?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2010 · Esfera: Federal.",
    );
  });

  it("returns null without any UC in the selection", () => {
    expect(analyse({ ...NORDESTE, resumo: null })).toBeNull();
  });
});
