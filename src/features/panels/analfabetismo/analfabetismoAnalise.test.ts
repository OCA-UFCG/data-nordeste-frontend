import { describe, expect, it } from "vitest";
import { buildAnalfabetismoAnalise } from "@/features/panels/analfabetismo/analfabetismoAnalise";
import { buildCorIdadeGrid } from "@/features/panels/analfabetismo/analfabetismoGroups";
import {
  emptyAnalfabetismoPanel,
  type AnalfabetismoPanelData,
} from "@/features/panels/analfabetismo/analfabetismoPanel";

// Nordeste em 2022 no gamma (30/11/2026), com dois portes e duas células.
const NORDESTE_2022: AnalfabetismoPanelData = {
  ...emptyAnalfabetismoPanel({ ano: 2022, area: "nordeste" }),
  mediaNacional: 7,
  resumo: { naoAlfabetizadas: 6_123_753, total: 43_104_757, taxa: 14.21 },
  serie: [
    { ano: 2000, naoAlfabetizadas: 7_895_342 },
    { ano: 2010, naoAlfabetizadas: 7_430_331 },
    { ano: 2022, naoAlfabetizadas: 6_123_753 },
  ],
  porte: [
    { porte: "Mais de 500 mil", taxa: 5.56 },
    { porte: "2 mil a 5 mil", taxa: 22.63 },
  ],
  corIdade: buildCorIdadeGrid([
    { faixa: "60 anos ou mais", cor: "Indígena", taxa: 45.73 },
    { faixa: "15 a 19 anos", cor: "Parda", taxa: 2.4 },
  ]),
};

const analise = (data: AnalfabetismoPanelData) =>
  buildAnalfabetismoAnalise({ data, place: "Nordeste", placeFull: "Nordeste" });

describe("buildAnalfabetismoAnalise", () => {
  it("compares the year with the first census and the national average", () => {
    expect(analise(NORDESTE_2022)?.blocks[0]).toEqual({
      title: "Panorama",
      text: "Em 2022, no recorte selecionado (Nordeste), 6,1 milhões de pessoas de 15 anos ou mais não sabiam ler ou escrever um bilhete simples. Eram 7,9 milhões em 2000. A taxa de analfabetismo é de 14,2%, contra a média nacional de 7%.",
    });
  });

  it("does not compare the first census with itself", () => {
    const text = analise({
      ...NORDESTE_2022,
      filters: { ano: 2000, area: "nordeste" },
    })?.blocks[0].text;

    expect(text).not.toContain("Eram");
  });

  it("names the highest and lowest municipal size and the highest group", () => {
    expect(analise(NORDESTE_2022)?.blocks[1]).toEqual({
      title: "Desigualdades",
      text: "A taxa é maior nos municípios de 2 mil a 5 mil habitantes (22,6%) e menor nos de mais de 500 mil habitantes (5,6%). A maior taxa por idade e cor ou raça está entre as pessoas de cor ou raça indígena com 60 anos ou mais (45,7%).",
    });
  });

  it("writes the filters in the footnote", () => {
    expect(analise(NORDESTE_2022)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2022.",
    );
  });

  it("has no text when nobody aged 15 or more is in the selection", () => {
    expect(
      analise(emptyAnalfabetismoPanel({ ano: 2022, area: "nordeste" })),
    ).toBeNull();
  });
});
