import { describe, expect, it } from "vitest";
import {
  buildBalancaAnalise,
  formatUsd,
} from "@/features/panels/balanca/balancaAnalise";
import {
  type BalancaPanelData,
  emptyBalancaPanel,
} from "@/features/panels/balanca/balancaPanel";

const PERIODOS = {
  anos: [2026, 2025],
  meses: {
    2026: [1, 2, 3, 4, 5, 6, 7, 8],
    2025: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
};

// Números do gamma (04/12/2026): Nordeste e Recife (PE).
const panel = (
  filters: BalancaPanelData["filters"],
  serieAnual: BalancaPanelData["serieAnual"],
): BalancaPanelData => ({
  ...emptyBalancaPanel(filters, PERIODOS),
  serieAnual,
});

const NORDESTE = panel({ ano: 2025, area: "nordeste", mes: 8 }, [
  { ano: 2025, exportacao: 24_776_500_135, importacao: 27_275_747_504 },
]);

describe("buildBalancaAnalise", () => {
  it("escreve o modelo para um recorte com o ano inteiro", () => {
    const analise = buildBalancaAnalise({
      data: NORDESTE,
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise?.blocks).toEqual([
      {
        title: "Panorama",
        text: "Em 2025, o recorte selecionado (Nordeste) registrou US$ 24,78 Bi FOB em exportações e US$ 27,28 Bi FOB em importações.",
      },
      {
        title: "Saldo comercial",
        text: "O saldo comercial, calculado como exportações menos importações, foi de US$ −2,50 Bi, um déficit.",
      },
    ]);
    expect(analise?.footnote).toContain("Nordeste · 2025");
  });

  it("nomeia o município e marca o ano incompleto", () => {
    const recife = panel(
      { ano: 2026, area: "nordeste", mes: 8, mun: ["2611606"] },
      [{ ano: 2026, exportacao: 71_200_726, importacao: 685_082_050 }],
    );
    const analise = buildBalancaAnalise({
      data: recife,
      place: "Recife (PE)",
      placeFull: "Recife (PE)",
    });

    expect(analise?.blocks[0].text).toBe(
      "Em 2026 (até agosto), Recife (PE) registrou US$ 71,20 Mi FOB em exportações e US$ 685,08 Mi FOB em importações.",
    );
  });

  it("diz superávit quando as exportações superam as importações", () => {
    const analise = buildBalancaAnalise({
      data: panel({ ano: 2025, area: "nordeste", mes: 8 }, [
        { ano: 2025, exportacao: 3e9, importacao: 1e9 },
      ]),
      place: "Nordeste",
      placeFull: "Nordeste",
    });

    expect(analise?.blocks[1].text).toMatch(/US\$ 2,00 Bi, um superávit\.$/);
  });

  it("sem comércio exterior no ano ou sem a série, não há texto", () => {
    const input = { place: "Nordeste", placeFull: "Nordeste" };

    expect(
      buildBalancaAnalise({
        ...input,
        data: panel({ ano: 2025, area: "nordeste", mes: 8 }, [
          { ano: 2025, exportacao: 0, importacao: 0 },
        ]),
      }),
    ).toBeNull();
    expect(
      buildBalancaAnalise({
        ...input,
        data: panel({ ano: 2025, area: "nordeste", mes: 8 }, null),
      }),
    ).toBeNull();
  });
});

describe("formatUsd", () => {
  it("põe o menos depois do US$", () => {
    expect(formatUsd(-2_497_000_000)).toBe("US$ −2,50 Bi");
  });
});
