import { describe, expect, it } from "vitest";
import { buildFneAnalise } from "@/features/panels/fne/fneAnalise";
import { DEFAULT_FNE_FILTERS } from "@/features/panels/fne/fneFilters";
import {
  emptyFnePanel,
  type FnePanelData,
} from "@/features/panels/fne/fnePanel";

// Números de Açailândia (MA) no gamma, os mesmos do exemplo do doc.
const ACAILANDIA: FnePanelData = {
  ...emptyFnePanel({ ...DEFAULT_FNE_FILTERS, ano: 2025, muns: ["2100055"] }),
  municipios: [{ cdMun: "2100055", nome: "Açailândia (MA)" }],
  totais: {
    quantidade: 1776,
    valor: 87333238.41,
    ticketMedio: 0,
    municipiosAtendidos: 1,
  },
  inicio: { quantidade: 608, valor: 52987300 },
  setores: [
    { label: "Agricultura", quantidade: 300, valor: 20000000 },
    { label: "Comércio e serviços", quantidade: 958, valor: 27621090.09 },
  ],
  programas: [
    { label: "FNE PNMPO", quantidade: 918, valor: 5662501.81 },
    { label: "PRONAF MULHER (GRUPO B)", quantidade: 336, valor: 5429000 },
  ],
};

describe("buildFneAnalise", () => {
  it("reproduz o exemplo do modelo para um município", () => {
    const analise = buildFneAnalise(ACAILANDIA);

    expect(analise?.blocks.map((block) => block.text)).toEqual([
      "Em 2025, o número de contratações do FNE em Açailândia (MA) foi de 1.776, com valor total de R$ 87,33 milhões. Em 2021, o número de contratações havia sido de 608, com valor total de R$ 52,99 milhões.",
      "Segmento econômico com maior número de contratações em 2025: comércio e serviços, com 53,94% das operações (958) e 31,63% do valor (R$ 27,62 milhões). Programa com maior número de contratações: FNE PNMPO, com 51,69% das operações.",
    ]);
  });

  it("fala do recorte fora do município e tira a comparação em 2021", () => {
    const analise = buildFneAnalise({
      ...ACAILANDIA,
      filters: { ...ACAILANDIA.filters, ano: 2021, muns: [] },
    });

    expect(analise?.blocks[0].text).toBe(
      "Em 2021, o número de contratações do FNE no recorte selecionado (Área da Sudene) foi de 1.776, com valor total de R$ 87,33 milhões.",
    );
  });

  it("não força um vencedor quando os programas empatam", () => {
    const analise = buildFneAnalise({
      ...ACAILANDIA,
      programas: [
        { label: "A", quantidade: 888, valor: 1 },
        { label: "B", quantidade: 888, valor: 1 },
      ],
    });

    expect(analise?.blocks[1].text).toContain(
      "Programas empatados com o maior número de contratações: A e B, com 50,00% das operações cada.",
    );
  });

  it("usa o singular da escala entre 1 e 2", () => {
    const analise = buildFneAnalise({
      ...ACAILANDIA,
      inicio: { quantidade: 608, valor: 1_310_000_000 },
    });

    expect(analise?.blocks[0].text).toContain("R$ 1,31 bilhão.");
  });

  it("sem contratação no recorte não gera texto", () => {
    expect(buildFneAnalise(emptyFnePanel(DEFAULT_FNE_FILTERS))).toBeNull();
  });
});
