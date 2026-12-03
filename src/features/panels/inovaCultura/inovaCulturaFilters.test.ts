import { describe, expect, it } from "vitest";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";
import {
  buildInovaSearch,
  DEFAULT_INOVA_FILTERS,
  isDefaultInovaFilters,
  parseInovaFilters,
  sanitizeInovaFilters,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";

const CATEGORIA = "Educação, cultura e criatividade: ação ç";

const dadosCom = (
  linhas: { uf: string; categoria: string }[],
): InovaCulturaPanelData => ({
  linhas: linhas.map(({ uf, categoria }) => ({
    uf,
    estado: uf,
    categoria,
    inscritos: 1,
    habilitados: 1,
    selecionados: 0,
  })),
  projetos: [],
});

describe("parseInovaFilters", () => {
  it("usa o padrão sem parâmetros", () => {
    expect(parseInovaFilters({})).toEqual(DEFAULT_INOVA_FILTERS);
  });

  it("cai na aba de estados quando visao é inválida", () => {
    expect(parseInovaFilters({ visao: "outra", uf: "BA" })).toEqual({
      visao: "estados",
      uf: "BA",
      categoria: null,
    });
  });

  it("rejeita UF fora do padrão de duas letras maiúsculas", () => {
    expect(parseInovaFilters({ uf: "ba" }).uf).toBeNull();
    expect(parseInovaFilters({ uf: "BAH" }).uf).toBeNull();
  });

  it("ignora UF na aba de categoria", () => {
    expect(parseInovaFilters({ visao: "categoria", uf: "BA" }).uf).toBeNull();
  });

  it("ignora categoria na aba de estados e corta a vazia", () => {
    expect(parseInovaFilters({ cat: CATEGORIA }).categoria).toBeNull();
    expect(
      parseInovaFilters({ visao: "categoria", cat: "   " }).categoria,
    ).toBeNull();
  });

  it("rejeita categoria com mais de 120 caracteres", () => {
    const longa = "a".repeat(121);

    expect(
      parseInovaFilters({ visao: "categoria", cat: longa }).categoria,
    ).toBeNull();
  });

  it("usa o primeiro valor quando a chave vem repetida", () => {
    expect(parseInovaFilters({ uf: ["PE", "BA"] }).uf).toBe("PE");
  });
});

describe("buildInovaSearch", () => {
  it("é vazio no padrão", () => {
    expect(buildInovaSearch(DEFAULT_INOVA_FILTERS)).toBe("");
  });

  // Regressão: a aba de categoria sem seleção saía como "" e recarregar a
  // página voltava para a aba de estados.
  it("mantém a aba de categoria mesmo sem categoria escolhida", () => {
    expect(
      buildInovaSearch({ visao: "categoria", uf: null, categoria: null }),
    ).toBe("?visao=categoria");
  });

  it("omite a aba quando é a de estados", () => {
    expect(
      buildInovaSearch({ visao: "estados", uf: "CE", categoria: null }),
    ).toBe("?uf=CE");
  });

  it("não escreve UF na aba de categoria", () => {
    expect(
      buildInovaSearch({ visao: "categoria", uf: "CE", categoria: null }),
    ).toBe("?visao=categoria");
  });

  it("faz ida e volta com categoria cheia de acentos, vírgulas e espaços", () => {
    const search = buildInovaSearch({
      visao: "categoria",
      uf: null,
      categoria: CATEGORIA,
    });
    const back = parseInovaFilters(
      Object.fromEntries(new URLSearchParams(search)),
    );

    expect(back).toEqual({
      visao: "categoria",
      uf: null,
      categoria: CATEGORIA,
    });
  });
});

describe("isDefaultInovaFilters", () => {
  it("ignora a aba", () => {
    expect(
      isDefaultInovaFilters({ visao: "categoria", uf: null, categoria: null }),
    ).toBe(true);
  });

  it("não é padrão com UF escolhida", () => {
    expect(
      isDefaultInovaFilters({ visao: "estados", uf: "PE", categoria: null }),
    ).toBe(false);
  });
});

describe("sanitizeInovaFilters", () => {
  const data = dadosCom([
    { uf: "BA", categoria: "Audiovisual" },
    { uf: "PE", categoria: "Audiovisual" },
  ]);

  it("tira a UF que não tem linhas", () => {
    expect(
      sanitizeInovaFilters(
        { visao: "estados", uf: "XX", categoria: null },
        data,
      ).uf,
    ).toBeNull();
  });

  it("mantém a UF que tem linhas", () => {
    expect(
      sanitizeInovaFilters(
        { visao: "estados", uf: "PE", categoria: null },
        data,
      ).uf,
    ).toBe("PE");
  });

  it("tira a categoria que não existe nos dados", () => {
    expect(
      sanitizeInovaFilters(
        { visao: "categoria", uf: null, categoria: "Inexistente" },
        data,
      ).categoria,
    ).toBeNull();
  });

  it("mantém os filtros quando o painel veio vazio", () => {
    const vazio: InovaCulturaPanelData = { linhas: [], projetos: [] };
    const filtros = { visao: "estados" as const, uf: "XX", categoria: null };

    expect(sanitizeInovaFilters(filtros, vazio)).toEqual(filtros);
  });
});
