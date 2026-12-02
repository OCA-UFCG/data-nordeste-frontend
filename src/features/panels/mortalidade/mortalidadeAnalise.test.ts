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
    { ano: 2010, taxa: 13098 / 841.14 },
    { ano: 2025, taxa: 8907 / 679.235 },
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

const analise = (data = NORDESTE) =>
  buildMortalidadeAnalise({ data, place: "Nordeste", placeFull: "Nordeste" });

describe("buildMortalidadeAnalise", () => {
  it("writes the prototype panorama with the first year to compare", () => {
    expect(analise()?.blocks[0].text).toBe(
      "Em 2025, no recorte selecionado (Nordeste), foram registrados 8,9 mil óbitos infantis em 679 mil nascidos vivos, uma taxa de 13,11 por mil. Em 2010, a taxa era de 15,57.",
    );
  });

  it("names the state with most deaths and every municipality tied at the top", () => {
    const text = analise()?.blocks[1].text;

    expect(text).toContain("Bahia tem o maior número de óbitos (2,3 mil).");
    expect(text).toContain(
      "Parari (PB) e São Félix do Piauí (PI), com 111,11 por mil",
    );
  });

  it("drops the state sentence when the selection has one state", () => {
    const text = analise({ ...NORDESTE, estados: [NORDESTE.estados[0]] })
      ?.blocks[1].text;

    expect(text).not.toContain("maior número de óbitos");
  });

  it("has no text without live births", () => {
    expect(analise(emptyMortalidadePanel(NORDESTE.filters))).toBeNull();
  });
});
