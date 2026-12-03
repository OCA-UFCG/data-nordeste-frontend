import { describe, expect, it } from "vitest";
import type {
  InovaCulturaPanelData,
  InovaLinha,
  InovaProjeto,
} from "@/features/panels/inovaCultura/inovaCulturaPanel";
import {
  categoriasInova,
  detalhePorCategoria,
  detalhePorUf,
  etapasFunil,
  filtrarInova,
  totaisInova,
  ufsInova,
  valoresPorUf,
  rotuloEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";

const AUDIOVISUAL = "Audiovisual e sua indústria";
const TECNOLOGIAS = "Tecnologias e mídias interativas";

const linha = (
  uf: string,
  estado: string,
  categoria: string,
  [inscritos, habilitados, selecionados]: [number, number, number],
): InovaLinha => ({
  uf,
  estado,
  categoria,
  inscritos,
  habilitados,
  selecionados,
});

const projeto = (
  uf: string,
  categoria: string,
  valorTotal: number,
): InovaProjeto => ({
  titulo: `Projeto ${uf}`,
  categoria,
  uf,
  municipio: "Cidade",
  subvencao: valorTotal * 0.9,
  contrapartida: valorTotal * 0.1,
  valorTotal,
});

// Números de exemplo do banco: 260 inscritos, 74 habilitados, 11 selecionados.
const dados: InovaCulturaPanelData = {
  linhas: [
    linha("PE", "Pernambuco", TECNOLOGIAS, [30, 10, 2]),
    linha("PE", "Pernambuco", AUDIOVISUAL, [22, 5, 0]),
    linha("BA", "Bahia", TECNOLOGIAS, [36, 8, 3]),
    linha("BA", "Bahia", AUDIOVISUAL, [20, 3, 0]),
    linha("AL", "Alagoas", AUDIOVISUAL, [14, 6, 0]),
    linha("PI", "Piauí", TECNOLOGIAS, [5, 1, 0]),
  ],
  projetos: [
    projeto("PE", TECNOLOGIAS, 398_300),
    projeto("BA", TECNOLOGIAS, 200_000),
  ],
};

const dadosPequenos: InovaCulturaPanelData = {
  linhas: [linha("ES", "Espírito Santo", AUDIOVISUAL, [0, 0, 0])],
  projetos: [],
};

describe("filtrarInova", () => {
  it("filtra linhas e projetos pela UF na aba de estados", () => {
    const filtrado = filtrarInova(dados, {
      visao: "estados",
      uf: "PE",
      categoria: null,
    });

    expect(filtrado.linhas).toHaveLength(2);
    expect(filtrado.projetos.map(({ uf }) => uf)).toEqual(["PE"]);
  });

  it("filtra pela categoria na aba de categoria", () => {
    const filtrado = filtrarInova(dados, {
      visao: "categoria",
      uf: null,
      categoria: AUDIOVISUAL,
    });

    expect(filtrado.linhas.every((l) => l.categoria === AUDIOVISUAL)).toBe(
      true,
    );
    expect(filtrado.projetos).toEqual([]);
  });

  it("ignora a UF na aba de categoria", () => {
    expect(
      filtrarInova(dados, { visao: "categoria", uf: "PE", categoria: null }),
    ).toBe(dados);
  });

  it("devolve tudo sem filtro", () => {
    expect(
      filtrarInova(dados, { visao: "estados", uf: null, categoria: null }),
    ).toBe(dados);
  });
});

describe("totaisInova", () => {
  it("soma contagens e valores e calcula a taxa de seleção", () => {
    const totais = totaisInova(dados);

    expect(totais.inscritos).toBe(127);
    expect(totais.habilitados).toBe(33);
    expect(totais.selecionados).toBe(5);
    expect(totais.valorTotal).toBe(598_300);
    expect(totais.selecaoEntreHabilitados).toBeCloseTo(15.1515, 3);
  });

  it("dá 14,86% para 11 selecionados de 74 habilitados", () => {
    const totais = totaisInova({
      linhas: [linha("BA", "Bahia", AUDIOVISUAL, [260, 74, 11])],
      projetos: [],
    });

    expect(totais.selecaoEntreHabilitados).toBeCloseTo(14.86, 2);
  });

  it("não tem taxa sem habilitados", () => {
    expect(totaisInova(dadosPequenos).selecaoEntreHabilitados).toBeNull();
  });
});

describe("etapasFunil", () => {
  it("segue a ordem inscritos, habilitados, selecionados", () => {
    const etapas = etapasFunil(totaisInova(dados));

    expect(etapas.map(({ key }) => key)).toEqual([
      "inscritos",
      "habilitados",
      "selecionados",
    ]);
    expect(etapas[0].pctInscritos).toBe(100);
  });

  it("calcula a parcela de inscritos de cada etapa", () => {
    const [, habilitados] = etapasFunil(totaisInova(dados));

    expect(habilitados.pctInscritos).toBeCloseTo(25.98, 2);
  });

  it("zera a parcela quando não há inscritos", () => {
    const etapas = etapasFunil(totaisInova(dadosPequenos));

    expect(etapas.map(({ pctInscritos }) => pctInscritos)).toEqual([
      null,
      null,
      null,
    ]);
  });
});

describe("valoresPorUf", () => {
  it("agrupa por UF, com o nome do estado, do maior para o menor", () => {
    const valores = valoresPorUf(dados.linhas);

    expect(valores.map(({ uf }) => uf)).toEqual(["BA", "PE", "AL", "PI"]);
    expect(valores[0]).toEqual({
      uf: "BA",
      nome: "Bahia",
      inscritos: 56,
      habilitados: 11,
      selecionados: 3,
    });
  });
});

describe("detalhePorCategoria e detalhePorUf", () => {
  it("ordena categorias por inscritos e desempata pelo nome", () => {
    const detalhe = detalhePorCategoria(dados.linhas);

    expect(detalhe.map(({ nome }) => nome)).toEqual([TECNOLOGIAS, AUDIOVISUAL]);
    expect(detalhe[0].inscritos).toBe(30 + 36 + 5);
  });

  it("agrupa por nome completo do estado", () => {
    expect(detalhePorUf(dados.linhas)[0].nome).toBe("Bahia");
  });

  it("desempata por nome quando os inscritos empatam", () => {
    const empate = [
      linha("PI", "Piauí", AUDIOVISUAL, [5, 0, 0]),
      linha("AL", "Alagoas", AUDIOVISUAL, [5, 0, 0]),
    ];

    expect(detalhePorUf(empate).map(({ nome }) => nome)).toEqual([
      "Alagoas",
      "Piauí",
    ]);
  });
});

describe("categoriasInova e ufsInova", () => {
  it("lista categorias distintas em ordem pt-BR", () => {
    expect(categoriasInova(dados)).toEqual([AUDIOVISUAL, TECNOLOGIAS]);
  });

  it("lista UFs distintas ordenadas pelo nome do estado", () => {
    expect(ufsInova(dados).map(({ nome }) => nome)).toEqual([
      "Alagoas",
      "Bahia",
      "Pernambuco",
      "Piauí",
    ]);
  });
});

describe("rotuloEtapa", () => {
  it("usa o singular só para 1", () => {
    expect(rotuloEtapa("selecionados", 1)).toBe("selecionado");
    expect(rotuloEtapa("habilitados", 1)).toBe("habilitado");
    expect(rotuloEtapa("inscritos", 0)).toBe("inscritos");
    expect(rotuloEtapa("selecionados", 11)).toBe("selecionados");
  });
});
