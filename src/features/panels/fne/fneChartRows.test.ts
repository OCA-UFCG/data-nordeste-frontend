import { describe, expect, it } from "vitest";
import { fneChartRows } from "@/features/panels/fne/fneChartRows";
import { emptyFnePanel } from "@/features/panels/fne/fnePanel";
import { DEFAULT_FNE_FILTERS } from "@/features/panels/fne/fneFilters";

const item = (label: string, quantidade: number) => ({
  label,
  quantidade,
  valor: quantidade * 10,
});

const PANEL = {
  ...emptyFnePanel(DEFAULT_FNE_FILTERS),
  estados: [item("Sergipe", 5), item("Alagoas", 9), item("Ceará", 1)],
  rides: [
    item("Fora de RIDE", 900),
    item("RIDE Petrolina-Juazeiro", 2),
    item("RIDE Grande Teresina", 3),
  ],
  portesPopulacionais: [
    item("Grande porte", 1),
    item("Pequeno porte", 2),
    item("Médio porte", 3),
  ],
};

const labels = (chart: Parameters<typeof fneChartRows>[1]) =>
  fneChartRows(PANEL, chart, "valor").map((row) => row.label);

describe("fneChartRows", () => {
  it("põe os estados em ordem alfabética, com a métrica da aba", () => {
    expect(fneChartRows(PANEL, "estados", "valor")).toEqual([
      { label: "Alagoas", value: 90 },
      { label: "Ceará", value: 10 },
      { label: "Sergipe", value: 50 },
    ]);
  });

  it("ordena as RIDEs do maior para o menor, com Fora de RIDE no fim", () => {
    expect(labels("rides")).toEqual([
      "RIDE Grande Teresina",
      "RIDE Petrolina-Juazeiro",
      "Fora de RIDE",
    ]);
  });

  it("segue a ordem fixa do porte populacional", () => {
    expect(labels("portesPopulacionais")).toEqual([
      "Pequeno porte",
      "Médio porte",
      "Grande porte",
    ]);
  });
});
