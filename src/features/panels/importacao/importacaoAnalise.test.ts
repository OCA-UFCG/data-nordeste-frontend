import { describe, expect, it } from "vitest";
import { buildImportacaoAnalise } from "@/features/panels/importacao/importacaoAnalise";
import type { ImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import {
  emptyImportacaoPanel,
  type ImportacaoPanelData,
} from "@/features/panels/importacao/importacaoPanel";

const FILTERS: ImportacaoFilters = {
  ano: 2020,
  area: "nordeste",
  mes: 8,
  visao: "geral",
};

// Os valores do exemplo do modelo (Camaçari, 2020), usados como os de um mês.
const comDados = (filters: ImportacaoFilters): ImportacaoPanelData => {
  const vazio = emptyImportacaoPanel(filters, { anos: [2020], meses: {} });

  return {
    ...vazio,
    geral: {
      ...vazio.geral,
      totais: { fob: 908_755, kg: 1000 },
      paises: [{ nome: "China", iso: "156", fob: 342_399 }],
      secoes: [
        {
          nome: "Produtos das indústrias químicas ou indústrias conexas",
          fob: 315_491,
          kg: 10,
        },
      ],
    },
  };
};

const CAMACARI = { ...FILTERS, uf: ["BA"], mun: ["2905701"] };

describe("buildImportacaoAnalise", () => {
  it("um município: o texto do modelo, no mês do filtro", () => {
    const analise = buildImportacaoAnalise({
      data: comDados(CAMACARI),
      place: "Camaçari (BA)",
      placeFull: "Nordeste · Bahia · Camaçari (BA)",
    });

    expect(analise?.blocks.map((block) => block.text)).toEqual([
      "Em agosto de 2020, o valor das importações de Camaçari (BA) foi de US$ 908.755 FOB.",
      "País de origem com maior valor importado: China (US$ 342.399). Seção de produtos com maior valor importado: Produtos das indústrias químicas ou indústrias conexas (US$ 315.491).",
    ]);
  });

  it("recorte maior: o nome da área no lugar do município", () => {
    const analise = buildImportacaoAnalise({
      data: comDados({ ...FILTERS, area: "semiarido" }),
      place: "Semiárido",
      placeFull: "Semiárido",
    });

    expect(analise?.blocks[0].text).toBe(
      "Em agosto de 2020, o valor das importações do recorte selecionado (Semiárido) foi de US$ 908.755 FOB.",
    );
  });

  it("sem importação no recorte, sem texto", () => {
    expect(
      buildImportacaoAnalise({
        data: emptyImportacaoPanel(FILTERS, { anos: [2020], meses: {} }),
        place: "Nordeste",
        placeFull: "Nordeste",
      }),
    ).toBeNull();
  });
});
