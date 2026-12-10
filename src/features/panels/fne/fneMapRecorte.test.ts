import { describe, expect, it } from "vitest";
import type { FneFilters } from "@/features/panels/fne/fneFilters";
import {
  fneMapArea,
  fneToRecorte,
  recorteToFne,
} from "@/features/panels/fne/fneMapRecorte";

const BASE: FneFilters = { ano: 2025, visao: "quantidade", muns: [] };

describe("fneMapArea", () => {
  it("isola o Semiárido e a Caatinga com a forma da malha", () => {
    expect(fneMapArea({ ...BASE, semiarido: "sim" })).toBe("semiarido");
    expect(fneMapArea({ ...BASE, bioma: "Caatinga" })).toBe("caatinga");
    expect(fneMapArea({ ...BASE, semiarido: "sim", bioma: "Caatinga" })).toBe(
      "semiarido",
    );
  });

  it("fica na área da Sudene nos recortes sem forma própria", () => {
    expect(fneMapArea(BASE)).toBe("sudene");
    expect(fneMapArea({ ...BASE, semiarido: "nao" })).toBe("sudene");
    expect(fneMapArea({ ...BASE, bioma: "Cerrado" })).toBe("sudene");
    expect(fneMapArea({ ...BASE, semiarido: "nao", bioma: "Caatinga" })).toBe(
      "sudene",
    );
  });
});

describe("recorte do mapa ↔ filtros do FNE", () => {
  it("vai e volta sem perder Estado nem Município", () => {
    const filters: FneFilters = { ...BASE, uf: "PE", muns: ["2611606"] };
    const recorte = fneToRecorte(filters);

    expect(recorte).toEqual({ uf: ["PE"], mun: ["2611606"] });
    expect(recorteToFne(filters, recorte)).toEqual(filters);
  });

  it("subir até a área limpa Estado e Município e mantém o resto", () => {
    const filters: FneFilters = {
      ...BASE,
      bioma: "Cerrado",
      uf: "BA",
      muns: ["2903201"],
    };

    expect(recorteToFne(filters, { uf: [], mun: [] })).toEqual({
      ...BASE,
      bioma: "Cerrado",
      muns: [],
    });
  });

  it("fica com um município só", () => {
    expect(
      recorteToFne(BASE, { uf: ["PE"], mun: ["2611606", "2607901"] }).muns,
    ).toEqual(["2611606"]);
  });
});
