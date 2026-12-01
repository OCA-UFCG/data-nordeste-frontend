import { describe, expect, it } from "vitest";
import {
  buildHBarGeometry,
  fitHBarLabel,
  resolveHBarLook,
  wrapHBarLabel,
} from "@/features/panels/hbarChart";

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

describe("buildHBarGeometry with a panel look", () => {
  it("sizes rows and bars and stretches the highest bar to the track", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 150,
      rows: ROWS,
      rowHeight: 50,
      barHeight: 20,
      fitHighest: true,
    });
    const [, highest] = geometry.rows;

    expect(highest.barHeight).toBe(20);
    expect(geometry.height).toBe(4 * 2 + 50 * 2);
    expect(highest.barX + highest.barWidth).toBe(500 - 52);
  });
});

describe("resolveHBarLook", () => {
  const LOOK = { rowHeight: 50, valueWeight: 400, narrow: { rowHeight: 38 } };

  it("keeps the wide look from the narrow breakpoint up", () => {
    expect(resolveHBarLook(LOOK, 520)).toEqual({
      rowHeight: 50,
      valueWeight: 400,
    });
  });

  it("lays the narrow options over the wide ones on a phone", () => {
    expect(resolveHBarLook(LOOK, 329).rowHeight).toBe(38);
  });
});

describe("fitHBarLabel with a smaller font", () => {
  it("fits more characters at 11 px than at 12 px", () => {
    const label = "Cedro de São João (SE)";

    expect(fitHBarLabel(label, 112, 11).length).toBeGreaterThan(
      fitHBarLabel(label, 112).length,
    );
  });
});

describe("wrapHBarLabel", () => {
  it("breaks a long name between words, like the Figma mobile", () => {
    expect(wrapHBarLabel("Cedro de São João (SE)", 112, 11)).toEqual([
      "Cedro de São João",
      "(SE)",
    ]);
    expect(wrapHBarLabel("Lafaiete Coutinho (BA)", 112, 11)).toEqual([
      "Lafaiete Coutinho",
      "(BA)",
    ]);
  });

  it("keeps a short name on one line", () => {
    expect(wrapHBarLabel("Parari (PB)", 112, 11)).toEqual(["Parari (PB)"]);
  });

  it("cuts what does not fit in the second line", () => {
    const lines = wrapHBarLabel(
      "Central de Notificação, Captação e Distribuição de Órgãos",
      112,
      11,
    );

    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith("…")).toBe(true);
  });

  it("falls back to the one-line cut for a single word wider than the line", () => {
    expect(wrapHBarLabel("Abcdefghijklmnopqrstuvwxyz", 60, 12)).toEqual([
      fitHBarLabel("Abcdefghijklmnopqrstuvwxyz", 60, 12),
    ]);
  });
});
