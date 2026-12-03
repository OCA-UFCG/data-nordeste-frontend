import { describe, expect, it } from "vitest";
import {
  buildImunizacaoAnalise,
  describeEmpatadas,
  describeExtremos,
  IMUNIZACAO_LEITURA,
  type ImunizacaoAnaliseInput,
} from "@/features/panels/imunizacao/imunizacaoAnalise";
import type { CoberturaVacina } from "@/features/panels/imunizacao/imunizacaoPanel";

// Recife (PE), 2025: valores do gamma conferidos em 03/12/2026.
const RECIFE: CoberturaVacina[] = [
  { vacina: "Hepatite B (< 30 Dias)", cobertura: 134.4, meta: 95 },
  { vacina: "BCG", cobertura: 128.37, meta: 90 },
  { vacina: "Hepatite B (<= 1 dia)", cobertura: 65, meta: null },
  { vacina: "Influenza", cobertura: 20, meta: 90 },
];

const input = (
  vacinas: CoberturaVacina[],
  mun: string[] | undefined,
  place: string,
): ImunizacaoAnaliseInput => ({
  data: { filters: { ano: 2025, area: "nordeste", mun }, vacinas },
  place,
  placeFull: `${place} · 2025`,
});

describe("describeEmpatadas", () => {
  it("uma vacina leva a meta no fim", () => {
    expect(describeEmpatadas([RECIFE[1]])).toBe("BCG, com 128,37% (meta: 90%)");
  });

  it("sem meta no banco, o parêntese some", () => {
    expect(describeEmpatadas([RECIFE[2]])).toBe(
      "Hepatite B (<= 1 dia), com 65,00%",
    );
  });

  it("empatadas com a mesma meta listam as vacinas e uma meta", () => {
    expect(
      describeEmpatadas([
        { vacina: "Penta (DTP/HepB/Hib)", cobertura: 158.33, meta: 95 },
        { vacina: "Meningo C (1° Reforço)", cobertura: 158.33, meta: 95 },
        { vacina: "DTP (1° Reforço)", cobertura: 158.33, meta: 95 },
      ]),
    ).toBe(
      "Penta (DTP/HepB/Hib), Meningo C (1° Reforço) e DTP (1° Reforço), com 158,33% (meta: 95%)",
    );
  });

  it("empatadas com metas diferentes levam a meta de cada uma", () => {
    expect(
      describeEmpatadas([
        { vacina: "BCG", cobertura: 110.91, meta: 90 },
        { vacina: "Hepatite B (< 30 Dias)", cobertura: 110.91, meta: 95 },
        { vacina: "Hepatite B (<= 2 dias)", cobertura: 110.91, meta: null },
      ]),
    ).toBe(
      "BCG (meta: 90%), Hepatite B (< 30 Dias) (meta: 95%) e Hepatite B (<= 2 dias), com 110,91%",
    );
  });
});

describe("describeExtremos", () => {
  it("um município segue o modelo", () => {
    expect(describeExtremos(input(RECIFE, ["2611606"], "Recife (PE)"))).toBe(
      "Em 2025, a vacina com maior cobertura em Recife (PE) foi: Hepatite B (< 30 Dias), com 134,40% (meta: 95%). A vacina com menor cobertura foi: Influenza, com 20,00% (meta: 90%).",
    );
  });

  it("recortes maiores dizem o recorte selecionado", () => {
    expect(describeExtremos(input(RECIFE, undefined, "Nordeste"))).toMatch(
      /^Em 2025, a vacina com maior cobertura no recorte selecionado \(Nordeste\) foi:/,
    );
  });

  it("empate vai para o plural, em ordem alfabética", () => {
    const vacinas = [
      { vacina: "BCG", cobertura: 100, meta: 90 },
      { vacina: "Rotavírus", cobertura: 100, meta: 90 },
      { vacina: "Varicela", cobertura: 50, meta: 95 },
      { vacina: "Febre Amarela", cobertura: 50, meta: 95 },
    ];

    expect(describeExtremos(input(vacinas, ["1"], "Ichu (BA)"))).toBe(
      "Em 2025, as vacinas com maior cobertura em Ichu (BA) foram: BCG e Rotavírus, com 100,00% (meta: 90%). As vacinas com menor cobertura foram: Febre Amarela e Varicela, com 50,00% (meta: 95%).",
    );
  });

  it("todas empatadas: a frase da menor some", () => {
    const vacinas = [
      { vacina: "BCG", cobertura: 100, meta: 90 },
      { vacina: "Rotavírus", cobertura: 100, meta: 90 },
    ];

    expect(describeExtremos(input(vacinas, ["1"], "Ichu (BA)"))).toBe(
      "Em 2025, as vacinas com maior cobertura em Ichu (BA) foram: BCG e Rotavírus, com 100,00% (meta: 90%).",
    );
  });
});

describe("buildImunizacaoAnalise", () => {
  it("dá o panorama, a nota fixa e o rodapé com os filtros", () => {
    const analysis = buildImunizacaoAnalise(
      input(RECIFE, undefined, "Nordeste"),
    );

    expect(analysis?.blocks.map(({ title }) => title)).toEqual([
      "Panorama",
      "Como interpretar",
    ]);
    expect(analysis?.blocks[1].text).toBe(IMUNIZACAO_LEITURA);
    expect(analysis?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · 2025.",
    );
  });

  it("sem vacina no recorte, não há texto", () => {
    expect(buildImunizacaoAnalise(input([], undefined, "Nordeste"))).toBeNull();
  });
});
