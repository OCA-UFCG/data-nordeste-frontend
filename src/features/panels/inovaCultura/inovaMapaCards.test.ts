import { describe, expect, it } from "vitest";
import type { InovaMapaView } from "@/features/panels/inovaCultura/inovaCulturaRecorte";
import { montarInovaMapaCards } from "@/features/panels/inovaCultura/inovaMapaCards";

const MAPA: InovaMapaView = {
  inscritos: new Map([
    ["BA", 56],
    ["PI", 5],
  ]),
  selecionados: new Map([
    ["BA", 1],
    ["PI", 0],
  ]),
  projetos: new Map(),
};

describe("montarInovaMapaCards", () => {
  it("inscritos: as faixas de cor até '> 50'", () => {
    const { inscritos } = montarInovaMapaCards(MAPA, { uf: [], mun: [] });

    expect(inscritos.valores.get("BA")).toBe(56);
    expect(inscritos.classes.at(-1)?.label).toBe("> 50");
  });

  it("selecionados: estado neutro e círculos por UF sem recorte", () => {
    const { selecionados } = montarInovaMapaCards(MAPA, { uf: [], mun: [] });

    expect(selecionados.classes).toHaveLength(1);
    expect(selecionados.medida).toBe("projetos");
    expect([...selecionados.bubbles.items.keys()]).toEqual(["BA"]);
  });

  it("selecionados com UF: o círculo passa a medir o valor total", () => {
    const { selecionados } = montarInovaMapaCards(MAPA, {
      uf: ["BA"],
      mun: [],
    });

    expect(selecionados.medida).toBe("valorTotal");
  });
});
