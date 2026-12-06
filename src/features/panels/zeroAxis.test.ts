import { describe, expect, it } from "vitest";
import { buildSignedAxis, buildZeroAxis } from "@/features/panels/zeroAxis";

describe("buildZeroAxis", () => {
  it("covers the highest value in four round steps from zero", () => {
    expect(buildZeroAxis(1513)).toEqual({
      max: 1600,
      step: 400,
      ticks: [0, 400, 800, 1200, 1600],
    });
  });

  it("keeps the step when the value lands exactly on the last tick", () => {
    expect(buildZeroAxis(100).ticks).toEqual([0, 25, 50, 75, 100]);
  });

  it("uses fractional steps without floating point noise", () => {
    expect(buildZeroAxis(1.1).ticks).toEqual([0, 0.3, 0.6, 0.9, 1.2]);
  });

  it("falls back to 0–4 when there is no positive value", () => {
    expect(buildZeroAxis(0)).toEqual({
      max: 4,
      step: 1,
      ticks: [0, 1, 2, 3, 4],
    });
    expect(buildZeroAxis(-5).max).toBe(4);
  });
});

describe("buildSignedAxis", () => {
  it("is the zero axis when nothing is negative", () => {
    expect(buildSignedAxis(0, 1513)).toEqual({
      ...buildZeroAxis(1513),
      min: 0,
    });
  });

  it("covers both signs in round steps through zero", () => {
    const axis = buildSignedAxis(-63345, 59356);

    expect(axis.min).toBeLessThanOrEqual(-63345);
    expect(axis.max).toBeGreaterThanOrEqual(59356);
    expect(axis.ticks).toContain(0);
    expect(axis.ticks).toEqual([-80000, -40000, 0, 40000, 80000]);
  });

  it("keeps one step above zero when every value is negative", () => {
    const axis = buildSignedAxis(-500, 0);

    expect(axis.min).toBeLessThanOrEqual(-500);
    expect(axis.max).toBe(axis.step);
    expect(axis.ticks.at(-1)).toBe(axis.step);
  });

  it("drops floating point noise from fractional steps", () => {
    expect(buildSignedAxis(-0.7, 0.5).ticks).toEqual([
      -0.9, -0.6, -0.3, 0, 0.3, 0.6,
    ]);
  });
});
