import { describe, expect, it } from "vitest";
import {
  buildConservacaoSearch,
  describeConservacaoYears,
  parseConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";

describe("parseConservacaoFilters", () => {
  // Se a Área tem UC criada em cada ano, quem confere é `loadConservacaoPanel`.
  it("lê Todos quando não há ano válido", () => {
    expect(parseConservacaoFilters({}).anos).toBeUndefined();
    expect(
      parseConservacaoFilters({ ano: ["abc", "201"] }).anos,
    ).toBeUndefined();
  });

  it("lê vários anos, sem repetidos e do mais recente ao mais antigo", () => {
    expect(
      parseConservacaoFilters({ ano: ["1947", "2010", "1947", "x"] }).anos,
    ).toEqual([2010, 1947]);
  });

  it("lê nenhum ano marcado", () => {
    expect(parseConservacaoFilters({ ano: "nenhum" }).anos).toEqual([]);
  });

  it("mantém o ano territorial em 0", () => {
    expect(parseConservacaoFilters({ ano: "2010" }).ano).toBe(0);
  });

  it("aceita só as três esferas", () => {
    expect(parseConservacaoFilters({ esfera: "Federal" }).esfera).toBe(
      "Federal",
    );
    expect(
      parseConservacaoFilters({ esfera: "<script>" }).esfera,
    ).toBeUndefined();
  });

  it("mantém área, uf e mun como o filtro territorial", () => {
    expect(
      parseConservacaoFilters({ area: "caatinga", uf: "PE", mun: "2611606" }),
    ).toEqual({ ano: 0, area: "caatinga", uf: ["PE"], mun: ["2611606"] });
  });
});

describe("buildConservacaoSearch", () => {
  it("monta a URL só com o que difere do padrão", () => {
    expect(buildConservacaoSearch({ ano: 0, area: "nordeste" })).toBe("");
    expect(
      buildConservacaoSearch({
        ano: 0,
        anos: [2010, 1947],
        area: "nordeste",
        esfera: "Estadual",
      }),
    ).toBe("?ano=2010&ano=1947&esfera=Estadual");
  });

  it("guarda nenhum ano marcado na URL", () => {
    expect(buildConservacaoSearch({ ano: 0, anos: [], area: "nordeste" })).toBe(
      "?ano=nenhum",
    );
  });

  it("mantém área, uf e mun na URL", () => {
    expect(
      buildConservacaoSearch({
        ano: 0,
        area: "caatinga",
        uf: ["PE"],
        mun: ["2611606"],
      }),
    ).toBe("?area=caatinga&uf=PE&mun=2611606");
  });
});

describe("describeConservacaoYears", () => {
  it("nomeia até dois anos e conta a partir de três", () => {
    expect(describeConservacaoYears(undefined)).toBe("todos os anos");
    expect(describeConservacaoYears([])).toBe("nenhum ano");
    expect(describeConservacaoYears([2010])).toBe("2010");
    expect(describeConservacaoYears([2010, 1947])).toBe("1947 e 2010");
    expect(describeConservacaoYears([2010, 1990, 1947])).toBe("3 anos");
  });
});
