import { describe, expect, it } from "vitest";
import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";
import {
  topByPercentual,
  topByPopulacao,
} from "@/features/panels/quilombola/quilombolaRanking";

const municipio = (
  nome: string,
  populacao: number,
  percentual: number,
): QuilombolaMunicipio => ({
  cdMun: nome,
  uf: "MA",
  nome,
  populacao,
  percentual,
});

// Do maior para o menor em população, como vem do banco.
const RANKING = [
  municipio("Senhor do Bonfim (BA)", 15_999, 21.47),
  municipio("Salvador (BA)", 15_897, 0.66),
  municipio("Alcântara (MA)", 15_608, 84.52),
  municipio("Bonito (BA)", 7_967, 50.28),
];

describe("topByPopulacao", () => {
  it("orders the whole area independently of the municipal selection", () => {
    expect(
      topByPopulacao([...RANKING].reverse()).map((item) => item.nome),
    ).toEqual([
      "Senhor do Bonfim (BA)",
      "Salvador (BA)",
      "Alcântara (MA)",
      "Bonito (BA)",
    ]);
  });
});

describe("topByPercentual", () => {
  it("orders by share of the population without changing the input", () => {
    const top = topByPercentual(RANKING, 3);

    expect(top.map((item) => item.percentual)).toEqual([84.52, 50.28, 21.47]);
    expect(RANKING[0].nome).toBe("Senhor do Bonfim (BA)");
  });

  it("breaks ties by the number of quilombola people", () => {
    const tied = [municipio("A", 10, 27.64), municipio("B", 20, 27.64)];

    expect(topByPercentual(tied).map((item) => item.nome)).toEqual(["B", "A"]);
  });
});
