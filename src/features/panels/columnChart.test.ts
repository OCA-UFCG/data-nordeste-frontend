import { describe, expect, it } from "vitest";
import {
  buildColumnGeometry,
  resolveColumnLook,
} from "@/features/panels/columnChart";

const SERIE = [
  { label: "2000", values: [7.9] },
  { label: "2010", values: [7.4] },
  { label: "2022", values: [6.1] },
];

const IDADES = [
  { label: "15 a 19 anos", shortLabel: "15–19", values: [1.9, 2.2, null] },
  { label: "60 anos ou mais", shortLabel: "60+", values: [30.2, 27.7, 45.7] },
];

describe("buildColumnGeometry", () => {
  it("draws one column per value, from the zero base up", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: SERIE,
    });

    expect(geometry.columns).toHaveLength(3);
    geometry.columns.forEach((column) => {
      expect(column.y + column.height).toBeCloseTo(geometry.base);
    });
    expect(geometry.columns[0].height).toBeGreaterThan(
      geometry.columns[2].height,
    );
  });

  it("starts the axis at zero and covers the highest value", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: SERIE,
    });
    const values = geometry.ticks.map((tick) => tick.value);

    expect(values[0]).toBe(0);
    expect(values[values.length - 1]).toBeGreaterThanOrEqual(7.9);
  });

  it("keeps a minimum axis ceiling when asked", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: [{ label: "15 a 19 anos", values: [2] }],
      minMax: 50,
    });

    expect(geometry.ticks.at(-1)?.value).toBeGreaterThanOrEqual(50);
  });

  it("skips missing values and hidden series", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: IDADES,
      visible: [true, false, true],
    });

    expect(
      geometry.columns.map(({ group, series }) => [group, series]),
    ).toEqual([
      [0, 0],
      [1, 0],
      [1, 2],
    ]);
  });

  it("places the columns of a group side by side inside its slot", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: IDADES,
    });
    const [first, second, third] = geometry.columns.filter(
      (column) => column.group === 1,
    );

    expect(second.x).toBeGreaterThan(first.x + first.width);
    expect(third.x).toBeGreaterThan(second.x + second.width);
    expect(third.x + third.width).toBeLessThan(geometry.plot.x2);
  });

  it("uses the short labels on narrow charts", () => {
    const wide = buildColumnGeometry({
      width: 800,
      height: 240,
      groups: IDADES,
    });
    const narrow = buildColumnGeometry({
      width: 360,
      height: 240,
      groups: IDADES,
    });

    expect(wide.groups[1].label).toBe("60 anos ou mais");
    expect(narrow.groups[1].label).toBe("60+");
  });
});

describe("buildColumnGeometry with a panel look", () => {
  const TAXAS = [
    { label: "2010", values: [15.57] },
    { label: "2025", values: [13.11] },
  ];

  it("uses the panel ticks and a fixed column width", () => {
    const geometry = buildColumnGeometry({
      width: 1000,
      height: 240,
      groups: TAXAS,
      ticks: [0, 10, 20],
      columnWidth: 64,
    });

    expect(geometry.ticks.map((tick) => tick.value)).toEqual([0, 10, 20]);
    expect(geometry.columns[0].width).toBe(63);
  });

  it("falls back to the automatic axis when a value passes the last tick", () => {
    const geometry = buildColumnGeometry({
      width: 1000,
      height: 240,
      groups: [{ label: "2010", values: [25] }],
      ticks: [0, 10, 20],
    });

    expect(geometry.ticks.at(-1)?.value).toBeGreaterThanOrEqual(25);
  });

  it("starts the plot at the left edge without the value axis", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: TAXAS,
      hideValueAxis: true,
    });

    expect(geometry.plot.x1).toBe(0);
  });
});

describe("resolveColumnLook", () => {
  const LOOK = {
    valueFontSize: 12,
    columnWidth: 40,
    narrow: { valueFontSize: 9 },
  };

  it("keeps the wide look from the narrow breakpoint up", () => {
    expect(resolveColumnLook(LOOK, 560)).toEqual({
      valueFontSize: 12,
      columnWidth: 40,
    });
  });

  it("lays the narrow options over the wide ones on a phone", () => {
    expect(resolveColumnLook(LOOK, 329)).toEqual({
      valueFontSize: 9,
      columnWidth: 40,
    });
  });
});

describe("buildColumnGeometry with a narrow value axis", () => {
  it("starts the plot after the given axis width", () => {
    const geometry = buildColumnGeometry({
      width: 329,
      height: 200,
      groups: [{ label: "2010", values: [15.57] }],
      valueAxisWidth: 20,
    });

    expect(geometry.plot.x1).toBe(20);
  });
});
