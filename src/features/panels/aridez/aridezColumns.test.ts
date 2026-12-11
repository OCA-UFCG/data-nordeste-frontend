import { describe, expect, it } from "vitest";
import { EMPTY_ARIDEZ_AREAS } from "@/features/panels/aridez/aridezClasses";
import { buildAridezColumns } from "@/features/panels/aridez/aridezColumns";

describe("buildAridezColumns", () => {
  it("puts the axis in the unit of the largest class", () => {
    const columns = buildAridezColumns(
      {
        arido: 10_000,
        semiarido: 774_000,
        subumido: 230_000,
        umido: 540_000,
      },
      0,
    );

    expect(columns.unit.suffix).toBe(" Mi");
    expect(columns.axis.ticks).toEqual([0, 0.2, 0.4, 0.6, 0.8]);
    expect(columns.columns[1].height).toBeCloseTo(0.9675, 4);
  });

  // Feedback dos painéis (10/12/2026): faltava o "Sem dados", e o % passou a
  // ser da área total ("Percentual da área total" no tooltip).
  it("keeps the classes in index order, then Sem dados, with shares of the total", () => {
    const { columns } = buildAridezColumns(
      { ...EMPTY_ARIDEZ_AREAS, semiarido: 300, umido: 50 },
      50,
    );

    expect(columns.map(({ item }) => item.label)).toEqual([
      "Árido",
      "Semiárido",
      "Subúmido seco",
      "Úmido",
      "Sem dados",
    ]);
    expect(columns[1].percent).toBe(75);
    expect(columns[4].percent).toBe(12.5);
  });

  it("draws flat columns without area", () => {
    const { columns } = buildAridezColumns(EMPTY_ARIDEZ_AREAS, 0);

    expect(columns.every(({ height }) => height === 0)).toBe(true);
  });
});
