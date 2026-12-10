import { describe, expect, it } from "vitest";
import {
  buildNivelInstrucaoSearch,
  buildNivelInstrucaoVisaoSearch,
  NIVEL_INSTRUCAO_VISOES,
  NIVEL_VISAO_ETAPA,
  parseNivelInstrucaoVisao,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";

describe("NIVEL_VISAO_ETAPA", () => {
  it("liga cada aba de etapa à coluna do seu nível", () => {
    expect(NIVEL_VISAO_ETAPA).toEqual({
      sem: "sem",
      fund: "fund",
      medio: "medio",
      superior: "sup",
    });
  });
});

describe("NIVEL_INSTRUCAO_VISOES", () => {
  it("tem as cinco abas do Figma, só Geral e Ensino Superior habilitadas", () => {
    expect(NIVEL_INSTRUCAO_VISOES.map(({ label }) => label)).toEqual([
      "Geral",
      "Sem Instrução",
      "Ensino Fundamental",
      "Ensino Médio",
      "Ensino Superior",
    ]);
    expect(
      NIVEL_INSTRUCAO_VISOES.filter(({ disabled }) => !disabled).map(
        ({ key }) => key,
      ),
    ).toEqual(["geral", "superior"]);
  });
});

describe("parseNivelInstrucaoVisao", () => {
  it("abre a Geral por padrão", () => {
    expect(parseNivelInstrucaoVisao({})).toBe("geral");
  });

  it("abre o Ensino Superior pela URL", () => {
    expect(parseNivelInstrucaoVisao({ visao: "superior" })).toBe("superior");
  });

  it("não abre aba desabilitada nem desconhecida", () => {
    expect(parseNivelInstrucaoVisao({ visao: "medio" })).toBe("geral");
    expect(parseNivelInstrucaoVisao({ visao: "mapa" })).toBe("geral");
  });
});

describe("buildNivelInstrucaoVisaoSearch", () => {
  it("põe a aba na URL e mantém os filtros", () => {
    expect(buildNivelInstrucaoVisaoSearch("ano=2010&uf=PE", "superior")).toBe(
      "?ano=2010&uf=PE&visao=superior",
    );
  });

  it("tira o parâmetro na Geral, que é o padrão", () => {
    expect(
      buildNivelInstrucaoVisaoSearch("visao=superior&ano=2010", "geral"),
    ).toBe("?ano=2010");
    expect(buildNivelInstrucaoVisaoSearch("visao=superior", "geral")).toBe("");
  });
});

describe("buildNivelInstrucaoSearch", () => {
  it("mantém a aba aberta ao trocar os filtros", () => {
    expect(
      buildNivelInstrucaoSearch(
        { ano: 2010, area: "nordeste", uf: ["BA"] },
        "superior",
      ),
    ).toBe("?ano=2010&uf=BA&visao=superior");
  });

  it("na Geral, só os filtros que diferem do padrão", () => {
    expect(
      buildNivelInstrucaoSearch({ ano: 2022, area: "nordeste" }, "geral"),
    ).toBe("");
    expect(
      buildNivelInstrucaoSearch({ ano: 2022, area: "nordeste" }, "superior"),
    ).toBe("?visao=superior");
  });
});
