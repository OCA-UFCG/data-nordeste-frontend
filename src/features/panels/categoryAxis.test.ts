import { describe, expect, it } from "vitest";
import {
  buildCategoryAxis,
  highestPlottedValue,
  visibleSeriesIndexes,
} from "@/features/panels/categoryAxis";

describe("buildCategoryAxis", () => {
  const axis = buildCategoryAxis({
    width: 600,
    height: 240,
    count: 5,
    highest: 1513,
  });

  it("starts at zero on the base and covers the highest value", () => {
    expect(axis.ticks.map((tick) => tick.value)).toEqual([
      0, 400, 800, 1200, 1600,
    ]);
    expect(axis.y(0)).toBe(axis.base);
    expect(axis.y(1600)).toBeLessThan(axis.base);
  });

  it("centers each category in an equal slot of the plot", () => {
    expect(axis.slot).toBeCloseTo((axis.plot.x2 - axis.plot.x1) / 5);
    expect(axis.x(0)).toBeCloseTo(axis.plot.x1 + axis.slot / 2);
    expect(axis.x(4)).toBeCloseTo(axis.plot.x2 - axis.slot / 2);
  });

  it("gives the value axis margin to the slots when the axis is hidden", () => {
    const bare = buildCategoryAxis({
      width: 600,
      height: 240,
      count: 5,
      highest: 1513,
      hideValueAxis: true,
    });

    expect(bare.plot.x1).toBe(0);
    expect(bare.slot).toBeGreaterThan(axis.slot);
    expect(bare.x(0)).toBeCloseTo(bare.slot / 2);
  });
});

describe("visibleSeriesIndexes", () => {
  it("keeps every series when the legend hid none", () => {
    expect(visibleSeriesIndexes(3)).toEqual([0, 1, 2]);
  });

  it("drops the series the legend hid and keeps the unlisted ones", () => {
    expect(visibleSeriesIndexes(3, [true, false])).toEqual([0, 2]);
  });
});

describe("highestPlottedValue", () => {
  it("treats a missing value as zero", () => {
    expect(highestPlottedValue([12, null, 3])).toBe(12);
  });

  it("never goes below the axis floor", () => {
    expect(highestPlottedValue([1, null], 4)).toBe(4);
    expect(highestPlottedValue([], 4)).toBe(4);
  });
});
