import { describe, expect, it } from "vitest";
import {
  buildImunizacaoAnalise,
  describeEstados,
  describeMetas,
  describePanorama,
  describeVacinas,
} from "@/features/panels/imunizacao/imunizacaoAnalise";

const VACINAS = [
  { vacina: "BCG", cobertura: 102.86, meta: 90 },
  { vacina: "Hepatite B (≤ 2 dias)", cobertura: 72.9, meta: null },
  { vacina: "Varicela", cobertura: 65.82, meta: 95 },
];

const ESTADOS = [
  { sigla: "CE", nome: "Ceará", cobertura: 88.1 },
  { sigla: "MA", nome: "Maranhão", cobertura: 70.4 },
  { sigla: "PE", nome: "Pernambuco", cobertura: 80 },
];

describe("describePanorama", () => {
  it("dá doses, público-alvo e a cobertura agregada", () => {
    expect(
      describePanorama({ doses: 762, publico: 1000 }, "Nordeste · 2025"),
    ).toBe(
      "No recorte Nordeste · 2025, foram aplicadas 762 doses para um público-alvo de 1.000, uma cobertura de 76,2% somando todas as vacinas.",
    );
  });

  it("sem público-alvo, não há texto", () => {
    expect(describePanorama({ doses: 8, publico: 0 }, "Ichu")).toBeNull();
  });
});

describe("describeMetas", () => {
  it("conta só as vacinas que têm meta", () => {
    expect(describeMetas(VACINAS)).toBe(
      "1 de 2 vacinas com meta ficou abaixo dela.",
    );
  });

  it("diz quando todas alcançaram a meta", () => {
    expect(describeMetas([VACINAS[0]])).toBe(
      "Todas as vacinas com meta alcançaram a meta.",
    );
  });

  it("sem vacina com meta, não há texto", () => {
    expect(describeMetas([VACINAS[1]])).toBeNull();
  });
});

describe("describeVacinas", () => {
  it("dá a primeira e a última da lista ordenada", () => {
    expect(describeVacinas(VACINAS)).toEqual([
      "Maior cobertura: BCG (102,86%).",
      "Menor cobertura: Varicela (65,82%).",
    ]);
  });

  it("com uma vacina só, não compara", () => {
    expect(describeVacinas([VACINAS[0]])).toEqual([]);
  });
});

describe("describeEstados", () => {
  it("dá o estado de maior e o de menor cobertura", () => {
    expect(describeEstados(ESTADOS)).toBe(
      "Maior cobertura: Ceará (88,1%). Menor cobertura: Maranhão (70,4%).",
    );
  });
});

describe("buildImunizacaoAnalise", () => {
  it("monta os blocos e a nota dos filtros", () => {
    const analise = buildImunizacaoAnalise(
      {
        totais: { doses: 762, publico: 1000 },
        vacinas: VACINAS,
        estados: ESTADOS,
      },
      "Nordeste · 2025",
    );

    expect(analise?.blocks.map(({ title }) => title)).toEqual([
      "Panorama",
      "Metas",
      "Vacinas",
      "Estados",
    ]);
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros: Nordeste · 2025.",
    );
  });

  it("sem público-alvo no recorte, não há análise", () => {
    expect(
      buildImunizacaoAnalise(
        { totais: { doses: 0, publico: 0 }, vacinas: [], estados: [] },
        "Ichu (BA) · 2025",
      ),
    ).toBeNull();
  });
});
