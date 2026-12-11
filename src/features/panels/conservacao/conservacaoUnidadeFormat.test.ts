import { describe, expect, it } from "vitest";
import {
  formatUcArea,
  formatUcBiomas,
  UC_POPULACAO_COR,
  ucPopulacaoFaltante,
  ucPopulacaoRows,
} from "@/features/panels/conservacao/conservacaoUnidadeFormat";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";

const ALDEIA: UcUnidade = {
  cdCnuc: "261928",
  nome: "Área de Proteção Ambiental Aldeia-Beberibe",
  ano: "2010",
  grupo: "Uso Sustentável",
  categoria: "Área de Proteção Ambiental",
  esfera: "Estadual",
  biomas: "Mata Atlântica",
  areaHa: 31661.75,
  popTotal: 58818,
  popIndigena: 108,
  popQuilombola: 5,
  ppgiri: "Sem informação",
  planoManejo: "Portaria 166/2013 de 08/11/2013",
  atoLegal: "Decreto 34.692/2010 de 17/03/2010",
  conselhoGestor: "Portaria 076/2018 de 08/06/2018",
};

const bar = (label: string, value: number) => ({
  label,
  value,
  color: UC_POPULACAO_COR,
});

describe("formatUcArea", () => {
  it.each([
    [31661.75, "31,7 mil"],
    [1234567, "1,2 Mi"],
    [31.31, "31,3"],
    [0.45, "0,5"],
  ])("formats %d hectares as %j", (hectares, text) => {
    expect(formatUcArea(hectares)).toBe(text);
  });
});

describe("formatUcBiomas", () => {
  it("lists biomes with commas", () => {
    expect(formatUcBiomas("Área Marinha - Caatinga - Mata Atlântica")).toBe(
      "Área Marinha, Caatinga, Mata Atlântica",
    );
  });
});

describe("ucPopulacaoRows", () => {
  it("draws total, indigenous and quilombola", () => {
    expect(ucPopulacaoRows(ALDEIA)).toEqual([
      bar("Total", 58818),
      bar("Indígena", 108),
      bar("Quilombola", 5),
    ]);
    expect(ucPopulacaoFaltante(ALDEIA)).toBeNull();
  });

  it("keeps zero as a value", () => {
    const empty = { ...ALDEIA, popTotal: 0, popIndigena: 0, popQuilombola: 0 };

    expect(ucPopulacaoRows(empty)).toEqual([
      bar("Total", 0),
      bar("Indígena", 0),
      bar("Quilombola", 0),
    ]);
  });

  it("drops the missing groups and says which", () => {
    const partial = { ...ALDEIA, popIndigena: null, popQuilombola: null };

    expect(ucPopulacaoRows(partial)).toEqual([bar("Total", 58818)]);
    expect(ucPopulacaoFaltante(partial)).toBe(
      "Sem dado de população indígena e quilombola para esta UC.",
    );
  });

  it("names only the indigenous group when only it is missing", () => {
    expect(ucPopulacaoFaltante({ ...ALDEIA, popIndigena: null })).toBe(
      "Sem dado de população indígena para esta UC.",
    );
  });

  it("has no bars without the total", () => {
    expect(ucPopulacaoRows({ ...ALDEIA, popTotal: null })).toEqual([]);
  });
});
