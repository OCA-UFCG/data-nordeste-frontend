import { describe, expect, it } from "vitest";
import {
  buildConservacaoVisaoSearch,
  CONSERVACAO_VISOES,
  parseConservacaoVisao,
} from "@/features/panels/conservacao/conservacaoVisao";

describe("CONSERVACAO_VISOES", () => {
  it("tem as duas abas do Figma, as duas habilitadas", () => {
    expect(CONSERVACAO_VISOES).toEqual([
      { key: "geral", label: "Visão geral" },
      { key: "unidade", label: "Visão por Unidade de Conservação" },
    ]);
  });
});

describe("parseConservacaoVisao", () => {
  it("abre a Visão geral por padrão", () => {
    expect(parseConservacaoVisao({})).toBe("geral");
  });

  it("abre a Visão por Unidade de Conservação pela URL", () => {
    expect(parseConservacaoVisao({ visao: "unidade" })).toBe("unidade");
  });

  it("não abre visão desconhecida", () => {
    expect(parseConservacaoVisao({ visao: "mapa" })).toBe("geral");
  });
});

describe("buildConservacaoVisaoSearch", () => {
  it("põe a visão na URL e mantém os outros parâmetros", () => {
    expect(buildConservacaoVisaoSearch("ano=2010&uc=123", "unidade")).toBe(
      "?ano=2010&uc=123&visao=unidade",
    );
  });

  it("tira o parâmetro na Visão geral, que é o padrão", () => {
    expect(buildConservacaoVisaoSearch("visao=unidade&uc=123", "geral")).toBe(
      "?uc=123",
    );
    expect(buildConservacaoVisaoSearch("visao=unidade", "geral")).toBe("");
  });
});
