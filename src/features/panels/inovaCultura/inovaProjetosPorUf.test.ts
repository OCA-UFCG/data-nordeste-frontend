import { describe, expect, it } from "vitest";
import type { InovaProjeto } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import {
  localizacaoDoProjeto,
  projetosPorUf,
} from "@/features/panels/inovaCultura/inovaProjetosPorUf";

const projeto = (
  uf: string,
  municipio: string,
  valorTotal: number,
): InovaProjeto => ({
  titulo: `Projeto de ${municipio}`,
  categoria: "Tecnologias e mídias interativas",
  uf,
  municipio,
  subvencao: valorTotal,
  contrapartida: 0,
  valorTotal,
});

describe("projetosPorUf", () => {
  it("agrupa os projetos pela UF", () => {
    const porUf = projetosPorUf([
      projeto("CE", "Fortaleza", 207900),
      projeto("BA", "Salvador", 200000),
    ]);

    expect([...porUf.keys()].sort()).toEqual(["BA", "CE"]);
    expect(porUf.get("BA")?.map((item) => item.municipio)).toEqual([
      "Salvador",
    ]);
  });

  it("ordena os projetos da UF do maior valor total para o menor", () => {
    const porUf = projetosPorUf([
      projeto("CE", "Fortaleza", 207900),
      projeto("CE", "Pacoti", 218000),
    ]);

    expect(porUf.get("CE")?.map((item) => item.municipio)).toEqual([
      "Pacoti",
      "Fortaleza",
    ]);
  });

  it("não tem entrada para UF sem projeto", () => {
    expect(projetosPorUf([]).get("PI")).toBeUndefined();
  });
});

describe("localizacaoDoProjeto", () => {
  it("junta município e estado", () => {
    expect(localizacaoDoProjeto("Fortaleza", "Ceará")).toBe("Fortaleza, Ceará");
  });

  it("fica só com o estado quando o município veio vazio", () => {
    expect(localizacaoDoProjeto("", "Ceará")).toBe("Ceará");
  });
});
