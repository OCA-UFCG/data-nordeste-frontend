import { describe, expect, it } from "vitest";
import { buildAridezAnalise } from "@/features/panels/aridez/aridezAnalise";
import { EMPTY_ARIDEZ_AREAS } from "@/features/panels/aridez/aridezClasses";

// Gamma, 04/12/2026: Baixa Grande (BA), o exemplo do modelo, e Pernambuco.
const BAIXA_GRANDE = {
  ano: 2021,
  areas: { arido: 0, semiarido: 967.25, subumido: 0, umido: 0 },
  baseAreas: { arido: 0, semiarido: 45.51, subumido: 907.33, umido: 14.42 },
  territorio: { areaKm2: 967.514, municipios: 1, municipiosPab: 1 },
  municipio: true,
  place: "Baixa Grande (BA)",
  placeFull: "Nordeste · Baixa Grande (BA)",
};

const PERNAMBUCO = {
  ...BAIXA_GRANDE,
  areas: { arido: 0, semiarido: 79_384.95, subumido: 9_000, umido: 9_600 },
  baseAreas: { arido: 0, semiarido: 76_637.3, subumido: 9_000, umido: 9_600 },
  territorio: { areaKm2: 98_049.272, municipios: 184, municipiosPab: 149 },
  municipio: false,
  place: "Pernambuco",
  placeFull: "Nordeste · Pernambuco",
};

const textOf = (input: Parameters<typeof buildAridezAnalise>[0]) =>
  buildAridezAnalise(input)?.blocks.map((block) => block.text);

describe("buildAridezAnalise", () => {
  it("follows the model for one municipality", () => {
    expect(textOf(BAIXA_GRANDE)).toEqual([
      "No período consolidado em 2021, a classe de aridez com maior área em Baixa Grande (BA) foi: semiárido, com 967,25\u00a0km² de um território de 967,51\u00a0km². No período consolidado em 1991 (primeiro da série), a área nessa mesma classe foi de 45,51\u00a0km².",
      "Inclusão do município na Área Suscetível à Desertificação do Plano de Ação Brasileiro de Combate à Desertificação (PAB): Sim. A classificação por aridez ajuda a identificar áreas com menor disponibilidade de água para a população e para as atividades produtivas.",
    ]);
  });

  it("says Não for a municipality outside the PAB", () => {
    const fora = {
      ...BAIXA_GRANDE,
      territorio: { areaKm2: 218.843, municipios: 1, municipiosPab: 0 },
    };

    expect(textOf(fora)?.[1]).toContain("(PAB): Não.");
  });

  it("counts the PAB municipalities of a larger selection", () => {
    const [panorama, desertificacao] = textOf(PERNAMBUCO) ?? [];

    expect(panorama).toContain(
      "com maior área no recorte selecionado (Pernambuco) foi: semiárido, com 79.384,95\u00a0km² de um território de 98.049,27\u00a0km².",
    );
    expect(desertificacao).toContain(
      "Municípios do recorte na Área Suscetível à Desertificação do Plano de Ação Brasileiro de Combate à Desertificação (PAB): 149 de 184.",
    );
  });

  it("drops the 1991 sentence when 1991 itself is chosen", () => {
    const [panorama] = textOf({ ...BAIXA_GRANDE, ano: 1991 }) ?? [];

    expect(panorama).not.toContain("primeiro da série");
  });

  it("says when the class had no area in 1991", () => {
    const arido = {
      ...BAIXA_GRANDE,
      areas: { arido: 2_178.57, semiarido: 826.75, subumido: 0, umido: 0 },
      baseAreas: { arido: 0, semiarido: 3_005.32, subumido: 0, umido: 0 },
    };

    expect(textOf(arido)?.[0]).toContain(
      "foi: árido, com 2.178,57\u00a0km² de um território de 967,51\u00a0km². No período consolidado em 1991 (primeiro da série), não havia área nessa mesma classe.",
    );
  });

  it("keeps the text without the territory", () => {
    const [panorama, desertificacao] =
      textOf({ ...BAIXA_GRANDE, territorio: null }) ?? [];

    expect(panorama).toContain("com 967,25\u00a0km². No período");
    expect(desertificacao).toMatch(/^A classificação por aridez/);
  });

  it("writes the filters in the footnote and is null without classified area", () => {
    expect(buildAridezAnalise(BAIXA_GRANDE)?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · Baixa Grande (BA) · 2021.",
    );
    expect(
      buildAridezAnalise({ ...BAIXA_GRANDE, areas: EMPTY_ARIDEZ_AREAS }),
    ).toBeNull();
  });
});
