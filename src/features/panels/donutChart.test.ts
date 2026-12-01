import { describe, expect, it } from "vitest";
import {
  buildDonutGeometry,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIZE,
  DONUT_TABLE_WIDTH,
  donutArcPath,
  wrapLegendLabel,
} from "@/features/panels/donutChart";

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

  it("keeps every slice at 0% without an arc when the total is zero", () => {
    const geometry = buildDonutGeometry([0, 0]);

    expect(geometry.total).toBe(0);
    expect(geometry.arcs).toHaveLength(2);
    geometry.arcs.forEach((arc) => {
      expect(arc).toMatchObject({ share: 0, d: null });
    });
  });
});

describe("buildDonutGeometry labels", () => {
  // Nordeste em 2022 (gamma, 01/12/2026): em e fora do território quilombola.
  it("splits the quilombola territory like the prototype", () => {
    const [em, fora] = buildDonutGeometry([89_395, 805_709]).arcs;

    expect(em.share).toBeCloseTo(9.99, 2);
    expect(em.share + fora.share).toBeCloseTo(100, 10);
  });

  it("places a half-turn slice's label at the right edge of the ring", () => {
    const [first] = buildDonutGeometry([1, 1]).arcs;

    expect(first.labelX).toBe(DONUT_CENTER + DONUT_RADIUS);
    expect(first.labelY).toBe(DONUT_CENTER + 4);
  });
});

describe("wrapLegendLabel", () => {
  it("quebra entre palavras sem passar do limite", () => {
    expect(
      wrapLegendLabel("Jogado em terreno baldio, encosta ou área pública", 34),
    ).toEqual(["Jogado em terreno baldio, encosta", "ou área pública"]);
  });

  it("deixa um rótulo curto numa linha só", () => {
    expect(wrapLegendLabel("Outro destino", 34)).toEqual(["Outro destino"]);
  });
});

describe("buildDonutTableLayout", () => {
  const labels = [
    "Coletado no domicílio por serviço de limpeza",
    "Outro destino",
  ];

  it("põe a legenda ao lado da rosca, centrada na altura dela", () => {
    const layout = buildDonutTableLayout(labels, true);

    expect(layout.width).toBe(DONUT_SIZE + 24 + DONUT_TABLE_WIDTH);
    expect(layout.height).toBe(DONUT_SIZE);
    expect(layout.legendX).toBe(DONUT_SIZE + 24);
    expect(layout.rows[1].y - layout.rows[0].y).toBe(2 * 15 + 8);
  });

  it("no estreito, centra a rosca e põe a legenda embaixo", () => {
    const layout = buildDonutTableLayout(labels, false);

    expect(layout.width).toBe(DONUT_TABLE_WIDTH);
    expect(layout.donutX).toBe((DONUT_TABLE_WIDTH - DONUT_SIZE) / 2);
    expect(layout.rows[0].y).toBeGreaterThan(DONUT_SIZE);
  });
});
