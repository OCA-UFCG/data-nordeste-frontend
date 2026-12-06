import { describe, expect, it } from "vitest";
import { buildExportacaoAnalise } from "@/features/panels/exportacao/exportacaoAnalise";
import { formatUsdExtenso } from "@/features/panels/exportacao/exportacaoFormat";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  emptyExportacaoPanel,
  type ExportacaoGeral,
} from "@/features/panels/exportacao/exportacaoPanel";

const NORDESTE: ExportacaoFilters = {
  ano: 2026,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

// Agosto de 2026 no banco gamma (conferido em 04/12/2026).
const GERAL_NORDESTE: Partial<ExportacaoGeral> = {
  totais: { fob: 3_010_264_161, kg: 4_747_076_700 },
  paises: [
    { nome: "China", iso: "156", fob: 797_616_803 },
    { nome: "Estados Unidos", iso: "840", fob: 400_000_000 },
  ],
  secoesFob: [
    { nome: "Produtos do reino vegetal", fob: 1_094_987_897, kg: 1 },
    { nome: "Produtos minerais", fob: 500_000_000, kg: 1 },
  ],
};

const GERAL_CAMACARI: Partial<ExportacaoGeral> = {
  totais: { fob: 84_326_324, kg: 1 },
  paises: [{ nome: "China", iso: "156", fob: 25_290_354 }],
  secoesFob: [
    {
      nome: "Produtos das indústrias químicas ou indústrias conexas",
      fob: 35_578_057,
      kg: 1,
    },
  ],
};

class ExportacaoPanelFake {
  static build(filters: ExportacaoFilters, geral: Partial<ExportacaoGeral>) {
    const panel = emptyExportacaoPanel(filters, { anos: [2026], meses: {} });

    return { ...panel, geral: { ...panel.geral, ...geral } };
  }
}

describe("formatUsdExtenso", () => {
  it("escreve dólares inteiros por extenso, como no modelo", () => {
    expect(formatUsdExtenso(33_224_293.4)).toBe("US$ 33.224.293");
  });
});

describe("buildExportacaoAnalise", () => {
  it("segue o modelo com um município", () => {
    const analise = buildExportacaoAnalise({
      data: ExportacaoPanelFake.build(
        { ...NORDESTE, uf: ["BA"], mun: ["2905701"] },
        GERAL_CAMACARI,
      ),
      place: "Camaçari (BA)",
      placeFull: "Nordeste · Bahia · Camaçari (BA)",
    });

    expect(analise?.blocks).toEqual([
      {
        title: "Panorama",
        text: "Em agosto de 2026, Camaçari (BA) registrou US$ 84.326.324 FOB em exportações.",
      },
      {
        title: "Destino e produtos",
        text: "País de destino com maior valor exportado: China (US$ 25.290.354). Seção de produtos com maior valor exportado: Produtos das indústrias químicas ou indústrias conexas (US$ 35.578.057).",
      },
    ]);
  });

  it("chama o recorte maior de recorte selecionado e usa o maior de cada lista", () => {
    const analise = buildExportacaoAnalise({
      data: ExportacaoPanelFake.build(NORDESTE, GERAL_NORDESTE),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise?.blocks[0].text).toBe(
      "Em agosto de 2026, o recorte selecionado (Nordeste) registrou US$ 3.010.264.161 FOB em exportações.",
    );
    expect(analise?.blocks[1].text).toContain(
      "País de destino com maior valor exportado: China (US$ 797.616.803).",
    );
    expect(analise?.footnote).toBe(
      "Texto gerado conforme os filtros aplicados: Nordeste · agosto de 2026. A seção escolhida nas abas Produto e Mercado não muda este texto.",
    );
  });

  it("sem países nem seções, fica só o panorama", () => {
    const analise = buildExportacaoAnalise({
      data: ExportacaoPanelFake.build(NORDESTE, {
        totais: GERAL_NORDESTE.totais,
      }),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise?.blocks.map((block) => block.title)).toEqual(["Panorama"]);
  });

  it("sem exportação no recorte, não há texto", () => {
    const analise = buildExportacaoAnalise({
      data: ExportacaoPanelFake.build(NORDESTE, {}),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise).toBeNull();
  });
});
