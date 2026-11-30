import { describe, expect, it } from "vitest";
import { buildHBarGeometry, fitHBarLabel } from "@/features/panels/hbarChart";

const ROWS = [
  { label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" },
  { label: "2 mil a 5 mil", value: 22.6, color: "#943D0C" },
];

describe("buildHBarGeometry", () => {
  it("draws one bar per row, proportional to the value", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
    });

    expect(geometry.rows).toHaveLength(2);
    expect(geometry.rows[1].barWidth / geometry.rows[0].barWidth).toBeCloseTo(
      22.6 / 5.6,
    );
    expect(geometry.rows[1].y).toBeGreaterThan(geometry.rows[0].y);
  });

  it("starts the bars after the label column", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
    });

    expect(geometry.rows[0].labelX).toBe(120);
    expect(geometry.rows[0].barX).toBeGreaterThan(120);
  });

  it("keeps the longest bar and its value inside the chart", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
    });

    expect(geometry.rows[1].valueX).toBeLessThan(500);
  });

  it("draws the reference line on the same scale as the bars", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
      reference: 5.6,
    });

    expect(geometry.reference?.x).toBeCloseTo(
      geometry.rows[0].barX + geometry.rows[0].barWidth,
    );
    expect(geometry.reference?.y2).toBe(geometry.height);
  });

  it("fits a reference larger than every bar", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: [{ label: "Único", value: 2, color: "#000" }],
      reference: 30,
    });

    expect(geometry.reference?.x).toBeLessThan(500);
  });

  it("has no reference line when none is given", () => {
    expect(
      buildHBarGeometry({ width: 500, labelWidth: 120, rows: ROWS }).reference,
    ).toBeNull();
  });
});

describe("fitHBarLabel", () => {
  it("keeps a label that fits", () => {
    expect(fitHBarLabel("Farmácia", 120)).toBe("Farmácia");
  });

  it("cuts a long label with an ellipsis inside the width", () => {
    const fitted = fitHBarLabel(
      "Central de Notificação, Captação e Distribuição de Órgãos Estadual",
      160,
    );

    expect(fitted.endsWith("…")).toBe(true);
    expect(fitted.length).toBeLessThanOrEqual(Math.floor(160 / 6.4));
  });
});
