import { describe, expect, it } from "vitest";
import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";
import {
  quilombolaRankingMunicipal,
  topByPercentual,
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

describe("quilombolaRankingMunicipal", () => {
  // Todos, na ordem do banco: a lista rola no card (feedback de 10/12/2026).
  it("keeps every municipality in the database order", () => {
    expect(quilombolaRankingMunicipal(RANKING)).toEqual([
      {
        code: "Senhor do Bonfim (BA)",
        label: "Senhor do Bonfim (BA)",
        value: 15_999,
      },
      { code: "Salvador (BA)", label: "Salvador (BA)", value: 15_897 },
      { code: "Alcântara (MA)", label: "Alcântara (MA)", value: 15_608 },
      { code: "Bonito (BA)", label: "Bonito (BA)", value: 7_967 },
    ]);
  });
});

describe("topByPercentual", () => {
  it("orders by share of the population without changing the input", () => {
    const top = topByPercentual(RANKING, undefined, 3);

    expect(top.map((item) => item.percentual)).toEqual([84.52, 50.28, 21.47]);
    expect(RANKING[0].nome).toBe("Senhor do Bonfim (BA)");
  });

  it("breaks ties by the number of quilombola people", () => {
    const tied = [municipio("A", 10, 27.64), municipio("B", 20, 27.64)];

    expect(topByPercentual(tied).map((item) => item.nome)).toEqual(["B", "A"]);
  });

  // O ranking de percentual segue o Município, que a consulta não aplica.
  it("keeps only the chosen municipalities", () => {
    expect(
      topByPercentual(RANKING, ["Salvador (BA)", "Bonito (BA)"]).map(
        (item) => item.nome,
      ),
    ).toEqual(["Bonito (BA)", "Salvador (BA)"]);
  });
});
