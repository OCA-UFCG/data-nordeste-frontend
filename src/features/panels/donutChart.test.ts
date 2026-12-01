import { describe, expect, it } from "vitest";
import {
  buildDonutArcs,
  buildDonutSideLayout,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIDE_MIN_WIDTH,
  DONUT_SIZE,
  DONUT_STACKED_SIZE,
  DONUT_STROKE,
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

describe("buildDonutSideLayout", () => {
  it("scales the ring to fill the 208 px box, without the arc-label margin", () => {
    const { donut } = buildDonutSideLayout({ width: 596, labels: ["Escolas"] });
    const outerDiameter = 2 * (DONUT_RADIUS + DONUT_STROKE / 2) * donut.scale;

    expect(outerDiameter).toBeCloseTo(208);
    expect(donut.inset).toBeCloseTo(16 * donut.scale);
  });

  it("centres the donut and the legend as one block when there is room", () => {
    const layout = buildDonutSideLayout({
      width: 596,
      labels: ["Escolas", "Outras"],
    });

    // 596 - (208 + 32 + 290) = 66 px de sobra: 33 de cada lado, como no Figma.
    expect(layout.stacked).toBe(false);
    expect(layout.donut).toMatchObject({ x: 33, size: 208 });
    expect(layout.legend.x).toBe(273);
    expect(layout.legend.width).toBe(290);
  });

  it("puts the block flush left when the legend takes all the spare width", () => {
    const layout = buildDonutSideLayout({ width: 500, labels: ["Escolas"] });

    expect(layout.donut.x).toBe(0);
    expect(layout.legend.x).toBe(240);
  });

  it("stacks the donut above a full-width legend below the breakpoint", () => {
    const layout = buildDonutSideLayout({
      width: 313,
      labels: ["Escolas", "Outras"],
    });

    expect(layout.width).toBe(313);
    expect(layout.stacked).toBe(true);
    expect(layout.donut.size).toBe(DONUT_STACKED_SIZE);
    expect(layout.donut.x).toBeCloseTo((313 - DONUT_STACKED_SIZE) / 2, 5);
    expect(layout.legend).toMatchObject({ x: 0, width: 313 });
    expect(layout.legend.rows[0].y).toBeGreaterThan(layout.donut.size);
  });

  it("switches to stacked exactly under DONUT_SIDE_MIN_WIDTH", () => {
    const labels = ["Escolas"];

    expect(
      buildDonutSideLayout({ width: DONUT_SIDE_MIN_WIDTH, labels }).stacked,
    ).toBe(false);
    expect(
      buildDonutSideLayout({ width: DONUT_SIDE_MIN_WIDTH - 1, labels }).stacked,
    ).toBe(true);
  });

  it("wraps a long label onto a second line in a narrow legend and grows the height", () => {
    const label = "Irrigação e dessedentação de animais";
    const narrow = buildDonutSideLayout({
      width: 480,
      labels: [label, "Escolas"],
    });
    const [wrapped, next] = narrow.legend.rows;

    expect(wrapped.lines).toHaveLength(2);
    expect(wrapped.lines.join(" ")).toBe(label);

    // Duas linhas de 16 px mais o vão de 10 px: a linha seguinte desce 42 px.
    expect(next.y - wrapped.y).toBe(42);
  });

  it("keeps short labels on one line", () => {
    const layout = buildDonutSideLayout({
      width: 596,
      labels: ["Escolas", "Outras"],
    });

    expect(layout.legend.rows.map((row) => row.lines)).toEqual([
      ["Escolas"],
      ["Outras"],
    ]);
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
