import { describe, expect, it } from "vitest";
import {
  buildHBarGeometry,
  fitHBarLabel,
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

describe("buildHBarGeometry compacto", () => {
  const rows = [
    { label: "A", value: 2, color: "#000" },
    { label: "B", value: 1, color: "#000" },
  ];

  it("usa linhas de 24 px e barras de 16 px", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows,
      compact: true,
    });

    expect(geometry.rows[1].y - geometry.rows[0].y).toBe(24);
    expect(geometry.rows[0].barHeight).toBe(16);
    expect(geometry.height).toBe(4 * 2 + 24 * 2);
  });

  it("sem compact, mantém 34 px e 22 px", () => {
    const geometry = buildHBarGeometry({ width: 500, labelWidth: 120, rows });

    expect(geometry.rows[1].y - geometry.rows[0].y).toBe(34);
    expect(geometry.rows[0].barHeight).toBe(22);
  });
});

describe("buildHBarGeometry com o nome acima da barra", () => {
  const LONG =
    "Área de Proteção Ambiental de Upaon-Açu / Miritiba / Alto Preguiças e a Plataforma Continental do Litoral Norte";
  const geometry = buildHBarGeometry({
    width: 300,
    labelWidth: 120,
    labelsAbove: true,
    rows: [
      { label: LONG, value: 2, color: "#000" },
      { label: "Parque", value: 1, color: "#000" },
    ],
  });

  it("começa a barra na borda e põe o nome em cima, à esquerda", () => {
    const [first] = geometry.rows;

    expect(first.barX).toBe(0);
    expect(first.above?.y).toBeLessThan(first.y);
  });

  it("quebra o nome longo em até duas linhas, com reticências", () => {
    const [first, second] = geometry.rows;

    expect(first.above?.lines).toHaveLength(2);
    expect(first.above?.lines[1].endsWith("…")).toBe(true);
    expect(second.above?.lines).toEqual(["Parque"]);
  });

  it("dá mais altura à linha de nome em duas linhas", () => {
    const [first, second] = geometry.rows;

    expect(second.y - first.y).toBeGreaterThan(40);
    expect(geometry.height).toBeGreaterThan(second.y + second.barHeight);
  });
});

describe("buildHBarGeometry com escala log", () => {
  // O valor médio da exportação: o ouro vale ~40 vezes o segundo produto.
  const VALOR_MEDIO = [
    { label: "Ouro", value: 117_551, color: "#F5791A" },
    { label: "Pedras", value: 3_228, color: "#F5791A" },
    { label: "Lagostas", value: 31, color: "#F5791A" },
  ];
  const widths = (scale: "linear" | "log") =>
    buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: VALOR_MEDIO,
      scale,
    }).rows.map((row) => row.barWidth);

  it("mantém visíveis as barras que a linear achataria", () => {
    const [ouro, , lagostas] = widths("log");

    expect(lagostas / ouro).toBeGreaterThan(0.25);
    expect(widths("linear")[2] / widths("linear")[0]).toBeLessThan(0.01);
  });

  it("mantém a ordem dos comprimentos", () => {
    const [ouro, pedras, lagostas] = widths("log");

    expect(ouro).toBeGreaterThan(pedras);
    expect(pedras).toBeGreaterThan(lagostas);
  });

  it("começa no piso abaixo de 1 quando há valores menores", () => {
    const [, menor] = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: [
        { label: "A", value: 10, color: "#000" },
        { label: "B", value: 0.5, color: "#000" },
      ],
      scale: "log",
    }).rows;

    expect(menor.barWidth).toBeGreaterThan(0);
  });
});
