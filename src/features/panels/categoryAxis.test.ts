import { describe, expect, it } from "vitest";
import {
  buildCategoryAxis,
  highestPlottedValue,
  lowestPlottedValue,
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

  it("keeps the positive-only geometry of before", () => {
    expect(axis.base).toBe(212);
    expect(axis.bottom).toBe(212);
    expect(axis.ticks).toEqual([
      { y: 212, value: 0 },
      { y: 164.5, value: 400 },
      { y: 117, value: 800 },
      { y: 69.5, value: 1200 },
      { y: 22, value: 1600 },
    ]);
  });

  it("lifts the zero line above the bottom edge with a negative value", () => {
    const signed = buildCategoryAxis({
      width: 600,
      height: 240,
      count: 5,
      highest: 1513,
      lowest: -500,
    });

    expect(signed.base).toBe(signed.y(0));
    expect(signed.base).toBeLessThan(signed.bottom);
    expect(signed.y(-500)).toBeLessThanOrEqual(signed.bottom);
    expect(signed.ticks[0].value).toBeLessThan(0);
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

describe("lowestPlottedValue", () => {
  it("never goes above zero and treats a missing value as zero", () => {
    expect(lowestPlottedValue([3, null, -2])).toBe(-2);
    expect(lowestPlottedValue([3, null])).toBe(0);
  });
});
