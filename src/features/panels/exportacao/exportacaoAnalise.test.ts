import { describe, expect, it } from "vitest";
import {
  buildExportacaoAnalise,
  describeExportacaoComparacao,
  describeExportacaoDestinos,
  describeExportacaoPanorama,
} from "@/features/panels/exportacao/exportacaoAnalise";
import { emptyExportacaoPanel } from "@/features/panels/exportacao/exportacaoPanel";

const FILTERS = {
  ano: 2026,
  area: "nordeste" as const,
  mes: 8,
  visao: "geral" as const,
};

describe("textos do Veja análise", () => {
  it("panorama com valor e peso, nada sem exportação", () => {
    expect(
      describeExportacaoPanorama(
        { fob: 3_010_264_161, kg: 4_747_076_700 },
        "Nordeste · agosto de 2026",
      ),
    ).toBe(
      "Em Nordeste · agosto de 2026, foram exportados $3,01 Bi em valor FOB, ou 4,75 Bi de quilos líquidos.",
    );
    expect(describeExportacaoPanorama({ fob: 0, kg: 0 }, "x")).toBeNull();
  });

  it("os três maiores destinos com a parte de cada um", () => {
    expect(
      describeExportacaoDestinos([
        { nome: "China", iso: "156", fob: 50 },
        { nome: "Espanha", iso: "724", fob: 30 },
        { nome: "Canadá", iso: "124", fob: 15 },
        { nome: "Chile", iso: "152", fob: 5 },
      ]),
    ).toBe(
      "China (50,0%), Espanha (30,0%) e Canadá (15,0%) foram os principais destinos.",
    );
    expect(
      describeExportacaoDestinos([{ nome: "China", iso: "156", fob: 1 }]),
    ).toBe("China (100,0%) foi o principal destino.");
  });

  it("compara com o mesmo mês do ano anterior da série", () => {
    const serie = [
      { ano: 2025, fob: 200 },
      { ano: 2026, fob: 150 },
    ];

    expect(describeExportacaoComparacao(serie, 2026, "agosto")).toBe(
      "Em relação a agosto de 2025, o valor exportado caiu 25,0%.",
    );
    expect(describeExportacaoComparacao(serie, 2025, "agosto")).toBeNull();
  });

  it("sem exportação, só a nota", () => {
    const analise = buildExportacaoAnalise(
      emptyExportacaoPanel(FILTERS, { anos: [2026], meses: {} }),
      "Nordeste · agosto de 2026",
      "agosto",
    );

    expect(analise.blocks).toEqual([]);
    expect(analise.footnote).toContain("Nordeste · agosto de 2026");
  });
});
