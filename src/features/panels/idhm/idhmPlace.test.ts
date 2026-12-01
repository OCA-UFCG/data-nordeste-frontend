import { describe, expect, it } from "vitest";
import {
  isDefaultIdhmFilters,
  withIdhmMunicipio,
  withIdhmUf,
} from "@/features/panels/idhm/idhmPlace";

const BASE = { ano: 2010, area: "sudene" } as const;

describe("withIdhmUf", () => {
  it("defaults to Pernambuco", () => {
    expect(withIdhmUf(BASE).uf).toEqual(["PE"]);
  });

  it("keeps the requested state", () => {
    expect(withIdhmUf({ ...BASE, uf: ["BA"] }).uf).toEqual(["BA"]);
  });

  it("reads the state from the municipality code", () => {
    expect(withIdhmUf({ ...BASE, mun: ["3100401"] }).uf).toEqual(["MG"]);
  });
});

describe("withIdhmMunicipio", () => {
  const municipios = [
    { cdMun: "2900108", nome: "Abaíra (BA)" },
    { cdMun: "2927408", nome: "Salvador (BA)" },
  ];

  it("keeps the requested municipality", () => {
    const selection = {
      filters: { ...BASE, uf: ["BA"], mun: ["2900108"] },
      ufs: [],
      municipios,
    };

    expect(withIdhmMunicipio(selection)).toBe(selection);
  });

  it("picks the capital of the state", () => {
    const selection = { filters: { ...BASE, uf: ["BA"] }, ufs: [], municipios };

    expect(withIdhmMunicipio(selection).filters.mun).toEqual(["2927408"]);
  });

  it("leaves the municipality empty when there are no options", () => {
    const selection = { filters: BASE, ufs: [], municipios: [] };

    expect(withIdhmMunicipio(selection).filters.mun).toBeUndefined();
  });
});

describe("isDefaultIdhmFilters", () => {
  it("treats Recife in the last census as the default, with or without the place", () => {
    expect(isDefaultIdhmFilters(BASE, 2010)).toBe(true);
    expect(
      isDefaultIdhmFilters({ ...BASE, uf: ["PE"], mun: ["2611606"] }, 2010),
    ).toBe(true);
  });

  it("is not the default with another year or municipality", () => {
    expect(isDefaultIdhmFilters({ ...BASE, ano: 2000 }, 2010)).toBe(false);
    expect(
      isDefaultIdhmFilters({ ...BASE, uf: ["PE"], mun: ["2600054"] }, 2010),
    ).toBe(false);
  });
});
