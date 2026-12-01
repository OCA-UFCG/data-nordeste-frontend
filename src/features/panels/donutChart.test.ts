import { describe, expect, it } from "vitest";
import {
  buildDonutArcs,
  buildDonutGeometry,
  DONUT_CENTER,
  DONUT_RADIUS,
  donutArcPath,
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

// Faixas de renda das famílias do Nordeste em 2026.
const RENDA = [4865, 2135, 49266];

describe("donutArcPath", () => {
  it("draws a clockwise arc from the top", () => {
    expect(donutArcPath(0, Math.PI / 2)).toBe(
      "M140.00 40.00A100 100 0 0 1 240.00 140.00",
    );
  });

  it("uses the large arc flag past half a turn", () => {
    expect(donutArcPath(0, Math.PI * 1.5)).toContain("A100 100 0 1 1");
  });

  it("splits a full turn in two half arcs", () => {
    expect(donutArcPath(0, Math.PI * 2)).toBe(
      "M140.00 40.00A100 100 0 0 1 140.00 240.00A100 100 0 0 1 140.00 40.00",
    );
  });
});

describe("buildDonutGeometry", () => {
  it("shares the total among the slices, in order", () => {
    const geometry = buildDonutGeometry(RENDA);

    expect(geometry.total).toBe(56266);
    expect(geometry.arcs.map((arc) => arc.share.toFixed(2))).toEqual([
      "8.65",
      "3.79",
      "87.56",
    ]);
  });

  it("starts each slice where the previous one ended", () => {
    const [first, second] = buildDonutGeometry([1, 1, 2]).arcs;

    expect(first.d).toBe("M140.00 40.00A100 100 0 0 1 240.00 140.00");
    expect(second.d).toBe("M240.00 140.00A100 100 0 0 1 140.00 240.00");
  });

  it("keeps a zero slice in the list without an arc", () => {
    const geometry = buildDonutGeometry([0, 10]);

    expect(geometry.arcs[0]).toMatchObject({ share: 0, d: null });
    expect(geometry.arcs[1].share).toBe(100);
    expect(geometry.arcs[1].d).toContain("140.00 240.00");
  });

  it("draws nothing when the total is zero", () => {
    expect(buildDonutGeometry([0, 0])).toEqual({ total: 0, arcs: [] });
  });
});
