import { describe, expect, it } from "vitest";
import {
  buildDonutArcs,
  DONUT_CENTER,
  DONUT_RADIUS,
} from "@/features/panels/donutChart";

// Nordeste em 2022 (gamma, 01/12/2026), como no protótipo.
const TERRITORIO = [
  { label: "Em território", value: 89_395, color: "#AA2C51" },
  { label: "Fora do território", value: 805_709, color: "#EFB2CC" },
];

describe("buildDonutArcs", () => {
  it("splits the circle by each slice's share of the total", () => {
    const [em, fora] = buildDonutArcs(TERRITORIO);

    expect(em.share).toBeCloseTo(0.0999, 4);
    expect(em.share + fora.share).toBeCloseTo(1, 10);
  });

  it("starts each slice where the previous one ended", () => {
    const [em, fora] = buildDonutArcs(TERRITORIO);
    const emLength = Number(em.dashArray.split(" ")[0]);

    expect(em.dashOffset).toBe("0.00");
    expect(Number(fora.dashOffset)).toBeCloseTo(-emLength, 1);
  });

  it("places a half-circle slice's label at the right edge", () => {
    const [first] = buildDonutArcs([
      { label: "A", value: 1, color: "#000" },
      { label: "B", value: 1, color: "#fff" },
    ]);

    expect(first.labelX).toBe(DONUT_CENTER + DONUT_RADIUS);
    expect(first.labelY).toBe(DONUT_CENTER + 4);
  });

  it("gives every slice no share when the total is zero", () => {
    const arcs = buildDonutArcs([{ label: "A", value: 0, color: "#000" }]);

    expect(arcs[0].share).toBe(0);
  });
});
