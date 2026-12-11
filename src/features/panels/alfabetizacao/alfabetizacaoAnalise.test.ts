import { describe, expect, it } from "vitest";
import {
  buildAlfabetizacaoAnalise,
  describeEstados,
  describeEvolucao,
  describeFaixas,
  describePanorama,
} from "@/features/panels/alfabetizacao/alfabetizacaoAnalise";

const QUILOMBOLAS = {
  populacao: 690_459,
  alfabetizados: 541_313,
  naoAlfabetizados: 149_146,
};
const GERAL = {
  populacao: 42_949_009,
  alfabetizados: 36_859_333,
  naoAlfabetizados: 6_089_676,
};
const SEM_POPULACAO = { populacao: 0, alfabetizados: 0, naoAlfabetizados: 0 };
const PESSOAS = "pessoas quilombolas";

const panorama = (grupo: typeof QUILOMBOLAS, geral = GERAL) =>
  describePanorama({ grupo, geral, pessoas: PESSOAS }, "Nordeste");

// Indígenas no Nordeste (banco do gamma, 30/11/2026).
const SERIE_INDIGENA = [
  {
    ano: 2010,
    contagem: {
      populacao: 160_640,
      alfabetizados: 121_455,
      naoAlfabetizados: 39_181,
    },
  },
  {
    ano: 2022,
    contagem: {
      populacao: 405_132,
      alfabetizados: 332_213,
      naoAlfabetizados: 72_919,
    },
  },
];

const ANALISE_BASE = {
  geral: GERAL,
  estados: [],
  faixas: [],
  serie: [],
  ano: 2022,
  pessoas: PESSOAS,
};

describe("describePanorama", () => {
  it("compares the quilombola rate with the total population", () => {
    expect(panorama(QUILOMBOLAS)).toBe(
      "No recorte Nordeste, 78,4% das pessoas quilombolas de 15 anos ou mais sabem ler e escrever (541.313 de 690.459). Na população total, a taxa é de 85,8%, 7,4 pontos percentuais acima.",
    );
  });

  it("says below when quilombolas read more than the total population", () => {
    const geral = { ...GERAL, alfabetizados: 30_000_000 };

    expect(panorama(QUILOMBOLAS, geral)).toContain("pontos percentuais abaixo");
  });

  it("has no text without quilombola population", () => {
    expect(panorama(SEM_POPULACAO)).toBeNull();
  });
});

describe("describeEvolucao", () => {
  it("compares the first and the last census", () => {
    expect(describeEvolucao(SERIE_INDIGENA)).toBe(
      "A taxa passou de 75,6% em 2010 para 82,0% em 2022, 6,4 pontos percentuais a mais.",
    );
  });

  it("has no text with a single census", () => {
    expect(describeEvolucao(SERIE_INDIGENA.slice(1))).toBeNull();
  });

  it("skips a census without population", () => {
    const serie = [{ ano: 2010, contagem: SEM_POPULACAO }, SERIE_INDIGENA[1]];

    expect(describeEvolucao(serie)).toBeNull();
  });
});

// As contagens só vão para os tooltips dos cards; o texto lê as taxas.
const SEM_CONTAGEM = { alfabetizados: 0, populacao: 0 };
const SEM_PESSOAS = { homens: SEM_CONTAGEM, mulheres: SEM_CONTAGEM };

describe("describeEstados", () => {
  it("names the highest and the lowest rate", () => {
    const estados = [
      {
        sigla: "AL",
        nome: "Alagoas",
        taxa: 70.2,
        taxaMapa: 70.2,
        ...SEM_CONTAGEM,
      },
      {
        sigla: "BA",
        nome: "Bahia",
        taxa: 81.7,
        taxaMapa: 81.7,
        ...SEM_CONTAGEM,
      },
      {
        sigla: "CE",
        nome: "Ceará",
        taxa: 73.6,
        taxaMapa: 73.6,
        ...SEM_CONTAGEM,
      },
    ];

    expect(describeEstados(estados)).toBe(
      "Maior taxa: Bahia (81,7%). Menor taxa: Alagoas (70,2%).",
    );
  });

  it("has nothing to compare with one state", () => {
    expect(
      describeEstados([
        {
          sigla: "PE",
          nome: "Pernambuco",
          taxa: 74.1,
          taxaMapa: 74.1,
          ...SEM_CONTAGEM,
        },
      ]),
    ).toBeNull();
  });
});

describe("describeFaixas", () => {
  it("shows the youngest and the oldest group", () => {
    const faixas = [
      {
        faixa: "65 anos ou mais",
        homens: 42.3,
        mulheres: 40.8,
        pessoas: SEM_PESSOAS,
      },
      {
        faixa: "35 a 44 anos",
        homens: 79.3,
        mulheres: 87.4,
        pessoas: SEM_PESSOAS,
      },
      {
        faixa: "15 a 19 anos",
        homens: 95.1,
        mulheres: 98.1,
        pessoas: SEM_PESSOAS,
      },
    ];

    expect(describeFaixas(faixas)).toEqual([
      "15 a 19 anos: 95,1% dos homens e 98,1% das mulheres.",
      "65 anos ou mais: 42,3% dos homens e 40,8% das mulheres.",
    ]);
  });

  it("skips a group without a rate", () => {
    const faixas = [
      {
        faixa: "65 anos ou mais",
        homens: null,
        mulheres: 40,
        pessoas: SEM_PESSOAS,
      },
      { faixa: "15 a 19 anos", homens: 95, mulheres: 98, pessoas: SEM_PESSOAS },
    ];

    expect(describeFaixas(faixas)).toHaveLength(1);
  });
});

describe("buildAlfabetizacaoAnalise", () => {
  it("builds the blocks with the filters in the footnote", () => {
    const analise = buildAlfabetizacaoAnalise(
      { ...ANALISE_BASE, grupo: QUILOMBOLAS },
      "Nordeste",
    );

    expect(analise?.blocks.map(({ title }) => title)).toEqual(["Panorama"]);
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros: Nordeste · Censo 2022.",
    );
  });

  it("adds the evolution and the chosen census for a historical series", () => {
    const analise = buildAlfabetizacaoAnalise(
      { ...ANALISE_BASE, grupo: QUILOMBOLAS, serie: SERIE_INDIGENA, ano: 2010 },
      "Nordeste",
    );

    expect(analise?.blocks[1].title).toBe("Evolução");
    expect(analise?.footnote).toContain("Censo 2010");
  });

  it("is null without the panel population", () => {
    expect(
      buildAlfabetizacaoAnalise(
        { ...ANALISE_BASE, grupo: SEM_POPULACAO },
        "Recife",
      ),
    ).toBeNull();
  });
});
