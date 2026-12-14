import { describe, expect, it } from "vitest";
import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";
import {
  inovaToRecorte,
  recorteToInova,
} from "@/features/panels/inovaCultura/inovaMapRecorte";

const ESTADOS: InovaFilters = { visao: "estados", uf: null, categoria: null };

describe("inovaToRecorte", () => {
  it("leva a UF do filtro ao mapa", () => {
    expect(inovaToRecorte({ ...ESTADOS, uf: "BA" })).toEqual({
      uf: ["BA"],
      mun: [],
    });
  });

  it("sem UF, o mapa mostra a área toda", () => {
    expect(inovaToRecorte(ESTADOS)).toEqual({ uf: [], mun: [] });
  });
});

describe("recorteToInova", () => {
  it("o clique numa UF a escolhe no filtro", () => {
    expect(recorteToInova(ESTADOS, { uf: ["PE"], mun: [] }).uf).toBe("PE");
  });

  // Clicar no oceano esvazia o recorte: o filtro volta a todos os estados.
  it("o recorte vazio limpa a UF", () => {
    expect(
      recorteToInova({ ...ESTADOS, uf: "PE" }, { uf: [], mun: [] }).uf,
    ).toBeNull();
  });
});
