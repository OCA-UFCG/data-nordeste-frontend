import { describe, expect, it } from "vitest";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import { bolhasSelecionados } from "@/features/panels/inovaCultura/inovaSelecionadosBolhas";

const projeto = (
  municipio: string,
  valorTotal: number,
  posicao?: [number, number],
): InovaProjeto => ({
  titulo: `Projeto em ${municipio}`,
  categoria: "Audiovisual",
  uf: "MG",
  municipio,
  subvencao: valorTotal,
  contrapartida: 0,
  valorTotal,
  ...(posicao ? { posicao } : {}),
});

const SELECIONADOS = new Map([
  ["MG", 2],
  ["AL", 0],
]);
const PROJETOS = new Map([
  [
    "MG",
    [
      projeto("Araçuaí", 209055, [-42.44, -16.85]),
      projeto("Januária", 75000, [-44.36, -15.49]),
      projeto("Januária", 25000, [-44.36, -15.49]),
      projeto("Sem coordenada", 10000),
    ],
  ],
]);

describe("bolhasSelecionados", () => {
  it("sem UF, um círculo por UF com os projetos selecionados", () => {
    const { itens, medida } = bolhasSelecionados(SELECIONADOS, PROJETOS, {
      uf: [],
      mun: [],
    });

    expect(medida).toBe("projetos");
    expect(itens.get("MG")).toEqual({ value: 2, label: "2" });
    expect(itens.has("AL")).toBe(false);
  });

  it("com UF, um círculo por município: tamanho = valor, número = projetos", () => {
    const { itens, medida } = bolhasSelecionados(SELECIONADOS, PROJETOS, {
      uf: ["MG"],
      mun: [],
    });

    expect(medida).toBe("valorTotal");
    expect(itens.get("MG|Januária")).toEqual({
      value: 100000,
      label: "2",
      at: [-44.36, -15.49],
    });
    expect(itens.get("MG|Araçuaí")?.label).toBe("1");
  });

  it("projeto sem coordenada fica fora do mapa", () => {
    const { itens } = bolhasSelecionados(SELECIONADOS, PROJETOS, {
      uf: ["MG"],
      mun: [],
    });

    expect(itens.has("MG|Sem coordenada")).toBe(false);
  });

  it("UF sem projetos selecionados não tem círculo", () => {
    const { itens } = bolhasSelecionados(SELECIONADOS, PROJETOS, {
      uf: ["AL"],
      mun: [],
    });

    expect(itens.size).toBe(0);
  });
});
