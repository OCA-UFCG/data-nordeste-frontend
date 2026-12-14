import { describe, expect, it } from "vitest";
import { buildMortalidadeAnalise } from "@/features/panels/mortalidade/mortalidadeAnalise";
import {
  emptyMortalidadePanel,
  type MortalidadeMunicipio,
  type MortalidadePanelData,
} from "@/features/panels/mortalidade/mortalidadePanel";

const municipio = (nome: string, taxa: number): MortalidadeMunicipio => ({
  cdMun: nome,
  uf: "PB",
  nome,
  nascidos: 18,
  obitos: 2,
  taxa,
});

// Nordeste em 2025 no gamma (30/11/2026), os números do protótipo.
const NORDESTE: MortalidadePanelData = {
  filters: { ano: 2025, area: "nordeste" },
  ufs: [
    { sigla: "BA", nome: "Bahia" },
    { sigla: "SE", nome: "Sergipe" },
  ],
  municipios: [],
  resumo: { nascidos: 679235, obitos: 8907, taxa: 8907 / 679.235 },
  serie: [
    { ano: 2010, nascidos: 841140, obitos: 13098, taxa: 13098 / 841.14 },
    { ano: 2025, nascidos: 679235, obitos: 8907, taxa: 8907 / 679.235 },
  ],
  estados: [
    { uf: "BA", obitos: 2335 },
    { uf: "SE", obitos: 442 },
  ],
  ranking: [
    municipio("Parari (PB)", 2000 / 18),
    municipio("São Félix do Piauí (PI)", 2000 / 18),
    municipio("Cedro de São João (SE)", 96.77),
  ],
  mapa: [],
};

const analise = (data = NORDESTE, place = "Nordeste") =>
  buildMortalidadeAnalise({ data, place, placeFull: place });

// João Pessoa (PB) no gamma (04/12/2026), o exemplo do modelo.
const JOAO_PESSOA: MortalidadePanelData = {
  ...NORDESTE,
  filters: { ano: 2025, area: "nordeste", mun: ["2507507"] },
  resumo: { nascidos: 11216, obitos: 145, taxa: 145_000 / 11216 },
  serie: [
    { ano: 2010, nascidos: 11503, obitos: 143, taxa: 143_000 / 11503 },
    { ano: 2025, nascidos: 11216, obitos: 145, taxa: 145_000 / 11216 },
  ],
};

describe("buildMortalidadeAnalise", () => {
  it("follows the model for one municipality", () => {
    expect(
      analise(JOAO_PESSOA, "João Pessoa (PB)")?.blocks.map(({ text }) => text),
    ).toEqual([
      "Em 2025, o número de nascidos vivos em João Pessoa (PB) foi de 11.216, e o de óbitos infantis (menores de 1 ano), de 145. A taxa de mortalidade infantil correspondente foi de 12,93 por mil nascidos vivos.",
      "Em 2010, o número de nascidos vivos havia sido de 11.503, e o de óbitos infantis, de 143, com taxa de 12,43 por mil nascidos vivos.",
    ]);
  });

  // Revisão de conteúdo (11/12): a série pula de 2010 para 2020, então o
  // bloco se chama pelo ano, não "Início da série".
  it("titles the 2010 block by its year", () => {
    expect(
      analise(JOAO_PESSOA, "João Pessoa (PB)")?.blocks.map(
        ({ title }) => title,
      ),
    ).toEqual(["Panorama", "Cenário em 2010"]);
  });

  it("names a larger selection as the selected area", () => {
    expect(analise()?.blocks[0].text).toBe(
      "Em 2025, o número de nascidos vivos no recorte selecionado (Nordeste) foi de 679.235, e o de óbitos infantis (menores de 1 ano), de 8.907. A taxa de mortalidade infantil correspondente foi de 13,11 por mil nascidos vivos.",
    );
  });

  it("drops the start of the series when 2010 itself is chosen", () => {
    const em2010 = {
      ...NORDESTE,
      filters: { ...NORDESTE.filters, ano: 2010 },
    };

    expect(analise(em2010)?.blocks).toHaveLength(1);
  });

  it("has no text without live births", () => {
    expect(analise(emptyMortalidadePanel(NORDESTE.filters))).toBeNull();
  });
});
