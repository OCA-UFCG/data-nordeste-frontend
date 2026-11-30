import { describe, expect, it } from "vitest";
import { gaugeDashArray, GAUGE_TRACK_PATH } from "@/features/panels/gaugeArc";

describe("gaugeDashArray", () => {
  it("paints the share of the half circle from the left", () => {
    expect(gaugeDashArray(85.8, 100)).toBe("269.5 314.2");
    expect(gaugeDashArray(50, 100)).toBe("157.1 314.2");
  });

  it("clamps values outside the range to the ends", () => {
    expect(gaugeDashArray(-5, 100)).toBe("0.0 314.2");
    expect(gaugeDashArray(120, 100)).toBe("314.2 314.2");
    expect(gaugeDashArray(10, 0)).toBe("0.0 314.2");
  });
});

describe("GAUGE_TRACK_PATH", () => {
  it("is the prototype half circle", () => {
    expect(GAUGE_TRACK_PATH).toBe("M30 130A100 100 0 0 1 230 130");
  });
});
