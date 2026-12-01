import { describe, expect, it } from "vitest";
import {
  buildDonutArcs,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIZE,
  DONUT_TABLE_WIDTH,
  wrapLegendLabel,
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
