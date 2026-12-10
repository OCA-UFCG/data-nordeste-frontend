import { describe, expect, it } from "vitest";
import {
  buildColumnGeometry,
  columnLabelFits,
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
  it("draws a negative column down from the zero line", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: [
        { label: "Nov", values: [300] },
        { label: "Dez", values: [-100] },
      ],
    });
    const [positive, negative] = geometry.columns;

    expect(negative.y).toBeCloseTo(geometry.base);
    expect(negative.height).toBeGreaterThan(0);
    expect(negative.negative).toBe(true);
    expect(positive.negative).toBe(false);
    expect(positive.y + positive.height).toBeCloseTo(geometry.base);
  });

  it("measures the negative side only with the visible series", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: [{ label: "Dez", values: [50, -100] }],
      visible: [true, false],
    });

    expect(geometry.base).toBe(geometry.bottom);
  });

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

  it("starts the plot at the left edge without the value axis", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: TAXAS,
      hideValueAxis: true,
    });

    expect(geometry.plot.x1).toBe(0);
  });

  it("keeps the default widths without a group share", () => {
    const serie = buildColumnGeometry({
      width: 1200,
      height: 240,
      groups: SERIE,
    });
    const idades = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: IDADES,
    });
    const slot = (idades.plot.x2 - idades.plot.x1) / IDADES.length;

    expect(serie.columns[0].width).toBe(120 - 1);
    expect(idades.columns[0].width).toBeCloseTo((slot * 0.72) / 3 - 1);
  });

  it("widens a single-series column to the group share, past 120 px", () => {
    const geometry = buildColumnGeometry({
      width: 1200,
      height: 240,
      groups: SERIE,
      groupShare: 0.64,
    });
    const slot = (geometry.plot.x2 - geometry.plot.x1) / SERIE.length;

    expect(geometry.columns[0].width).toBeCloseTo(slot * 0.64 - 1);
    expect(geometry.columns[0].width).toBeGreaterThan(120);
  });

  it("spreads grouped columns over the group share of the slot", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: IDADES,
      groupShare: 0.9,
    });
    const slot = (geometry.plot.x2 - geometry.plot.x1) / IDADES.length;

    expect(geometry.columns[0].width).toBeCloseTo((slot * 0.9) / 3 - 1);
  });

  it("keeps the default plot margins without a plot pad", () => {
    const geometry = buildColumnGeometry({
      width: 600,
      height: 240,
      groups: SERIE,
    });

    expect(geometry.ticks.at(-1)?.y).toBe(22);
    expect(geometry.base).toBe(240 - 28);
  });

  it("spaces the ticks over the plot pad (Figma race chart: 39.5 px)", () => {
    const geometry = buildColumnGeometry({
      width: 594,
      height: 190,
      groups: [{ label: "30 a 39", values: [33.9] }],
      plotPad: { top: 8, bottom: 24 },
    });
    const [zero, ten] = geometry.ticks;

    expect(geometry.ticks.map((tick) => tick.value)).toEqual([
      0, 10, 20, 30, 40,
    ]);
    expect(geometry.base).toBe(166);
    expect(zero.y - ten.y).toBeCloseTo(39.5);
  });
});

describe("resolveColumnLook", () => {
  const LOOK = {
    valueFontSize: 12,
    hideValueAxis: true,
    narrow: { valueFontSize: 9 },
  };

  it("keeps the wide look from the narrow breakpoint up", () => {
    expect(resolveColumnLook(LOOK, 560)).toEqual({
      valueFontSize: 12,
      hideValueAxis: true,
    });
  });

  it("lays the narrow options over the wide ones on a phone", () => {
    expect(resolveColumnLook(LOOK, 329)).toEqual({
      valueFontSize: 9,
      hideValueAxis: true,
    });
  });
});

describe("columnLabelFits", () => {
  it("fits a short label over a wide enough column", () => {
    expect(columnLabelFits("27 mil", 42)).toBe(true);
  });

  it("refuses a label wider than the column and its gap", () => {
    expect(columnLabelFits("27 mil", 20)).toBe(false);
    expect(columnLabelFits("57.836", 30)).toBe(false);
  });
});
