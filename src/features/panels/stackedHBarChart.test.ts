import { describe, expect, it } from "vitest";
import {
  buildStackedHBarGeometry,
  type StackedHBarRow,
  type StackedHBarSeries,
} from "@/features/panels/stackedHBarChart";

const SERIES: StackedHBarSeries[] = [
  { key: "agua", label: "Com água", color: "#943D0C" },
  { key: "poco", label: "Poço", color: "#FFD65A" },
  { key: "outros", label: "Outros", color: "#1f7a8c" },
];

const ROWS: StackedHBarRow[] = [
  { label: "Juazeiro", values: { agua: 1200, poco: 800, outros: 0 } },
  { label: "Sobral", values: { agua: 500, poco: 300 } },
];

const geometryOf = (rows: StackedHBarRow[] = ROWS) =>
  buildStackedHBarGeometry({
    width: 600,
    labelWidth: 120,
    series: SERIES,
    rows,
  });

describe("buildStackedHBarGeometry", () => {
  it("places each segment right after the previous one", () => {
    const [first] = geometryOf().rows;

    expect(first.segments).toHaveLength(2);
    expect(first.segments[1].x).toBeCloseTo(
      first.segments[0].x + first.segments[0].width,
    );
  });

  it("keeps the longest total inside the last axis tick", () => {
    const geometry = geometryOf();
    const lastTick = geometry.axis.ticks[geometry.axis.ticks.length - 1];

    for (const row of geometry.rows) {
      const end = row.segments[row.segments.length - 1];

      expect(end.x + end.width).toBeLessThanOrEqual(lastTick.x + 1e-9);
    }
    expect(geometry.rows[0].total).toBe(2000);
  });

  it("drops zero, negative and missing values", () => {
    const [first, second] = geometryOf([
      { label: "Zero", values: { agua: 0, poco: 5, outros: -3 } },
      { label: "Vazio", values: {} },
    ]).rows;

    expect(first.segments.map((segment) => segment.key)).toEqual(["poco"]);
    expect(first.total).toBe(5);
    expect(second.segments).toEqual([]);
    expect(second.total).toBe(0);
  });

  it("stacks rows vertically by the row height", () => {
    const [first, second] = geometryOf().rows;

    // Altura de linha fixa do gráfico (30 px): a barra fica centrada nela.
    expect(second.y - first.y).toBe(30);
    expect(first.centerY).toBe(first.y + first.barHeight / 2);
  });

  it("keeps only the axis when there are no rows", () => {
    const geometry = geometryOf([]);

    expect(geometry.rows).toEqual([]);
    expect(geometry.height).toBeGreaterThan(geometry.axis.y);
    expect(geometry.height).toBeLessThan(40);
  });
});

describe("buildStackedHBarGeometry normalizado", () => {
  const normalized = () =>
    buildStackedHBarGeometry({
      width: 600,
      labelWidth: 120,
      series: SERIES,
      rows: ROWS,
      normalize: true,
    });

  it("faz cada linha ocupar o trilho inteiro", () => {
    const [juazeiro, sobral] = normalized().rows;
    const fim = (row: typeof juazeiro) => {
      const last = row.segments[row.segments.length - 1];

      return last.x + last.width;
    };

    expect(fim(juazeiro)).toBeCloseTo(fim(sobral));
    expect(normalized().axis.ticks.at(-1)?.value).toBe(100);
  });

  it("guarda o valor original no segmento, para o rótulo e o tooltip", () => {
    const [juazeiro] = normalized().rows;

    expect(juazeiro.segments.map((segment) => segment.value)).toEqual([
      1200, 800,
    ]);
    expect(juazeiro.segments[0].width / juazeiro.segments[1].width).toBeCloseTo(
      1200 / 800,
    );
  });
});
