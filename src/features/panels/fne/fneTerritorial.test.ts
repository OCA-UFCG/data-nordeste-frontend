import { describe, expect, it } from "vitest";
import type { FneFilters } from "@/features/panels/fne/fneFilters";
import {
  fneToTerritorial,
  territorialToFne,
} from "@/features/panels/fne/fneTerritorial";

const FILTERS: FneFilters = {
  ano: 2025,
  visao: "valor",
  semiarido: "sim",
  bioma: "Caatinga",
  uf: "BA",
  muns: ["2903201"],
};

describe("FNE ↔ barra territorial", () => {
  it("vai e volta sem perder aba, Semiárido nem Bioma", () => {
    const territorial = fneToTerritorial(FILTERS);

    expect(territorial).toEqual({
      ano: 2025,
      area: "sudene",
      uf: ["BA"],
      mun: ["2903201"],
    });
    expect(territorialToFne(FILTERS, territorial)).toEqual(FILTERS);
  });

  it("trocar o ano e limpar o estado mantém o resto", () => {
    expect(territorialToFne(FILTERS, { ano: 2023, area: "sudene" })).toEqual({
      ano: 2023,
      visao: "valor",
      semiarido: "sim",
      bioma: "Caatinga",
      muns: [],
    });
  });
});
