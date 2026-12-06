import { describe, expect, it } from "vitest";
import {
  buildSignedTicks,
  buildStackedColumnGeometry,
} from "@/features/panels/stackedColumnChart";

describe("buildSignedTicks", () => {
  it("covers negative and positive values with round steps and the zero", () => {
    expect(buildSignedTicks(-0.6, 0.06)).toEqual([-0.6, -0.4, -0.2, 0, 0.2]);
  });

  it("starts at zero when nothing is negative", () => {
    expect(buildSignedTicks(0, 5.88)).toEqual([0, 1.5, 3, 4.5, 6]);
  });

  it("keeps an axis when every value is zero", () => {
    expect(buildSignedTicks(0, 0)).toEqual([0, 1]);
  });
});

const SALDO = [
  { label: "Jan", values: [-0.6] },
  { label: "Fev", values: [0.06] },
];

describe("buildStackedColumnGeometry", () => {
  it("draws negative values below the zero line", () => {
    const geometry = buildStackedColumnGeometry({
      width: 600,
      height: 240,
      groups: SALDO,
    });
    const [jan, fev] = geometry.segments;

    expect(jan.y).toBeCloseTo(geometry.zero);
    expect(jan.y + jan.height).toBeGreaterThan(geometry.zero);
    expect(fev.y + fev.height).toBeCloseTo(geometry.zero);
    expect(geometry.base).toBeGreaterThan(jan.y + jan.height - 0.001);
  });

  it("stacks the second series on top of the first", () => {
    const geometry = buildStackedColumnGeometry({
      width: 600,
      height: 240,
      groups: [{ label: "2025", values: [24.78, 27.28] }],
    });
    const [exportacao, importacao] = geometry.segments;

    expect(importacao.y + importacao.height).toBeCloseTo(exportacao.y);
    expect(geometry.ticks.at(-1)?.value).toBeGreaterThanOrEqual(52.06);
  });

  it("leaves hidden series out of the drawing and of the axis", () => {
    const geometry = buildStackedColumnGeometry({
      width: 600,
      height: 240,
      groups: [{ label: "2025", values: [24.78, 27.28] }],
      visible: [true, false],
    });

    expect(geometry.segments).toHaveLength(1);
    expect(geometry.ticks.at(-1)?.value).toBeLessThan(40);
  });

  it("uses the short labels on narrow charts", () => {
    const geometry = buildStackedColumnGeometry({
      width: 329,
      height: 240,
      groups: [{ label: "2025", shortLabel: "’25", values: [1] }],
    });

    expect(geometry.groups[0].label).toBe("’25");
  });
});
