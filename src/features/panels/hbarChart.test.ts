import { describe, expect, it } from "vitest";
import {
  buildHBarGeometry,
  fitHBarLabel,
  type HBarGeometry,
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

// Piso da escala: o eixo vai pelo menos até ele, sem linha desenhada (o card
// de vacinas da imunização tirou a linha de 100% e manteve a escala).
describe("buildHBarGeometry com piso da escala", () => {
  const BASE = { width: 500, labelWidth: 120 };
  const SESSENTA = { label: "BCG", value: 60, color: "#000" };

  it("stretches the scale up to the floor without drawing a line", () => {
    const comPiso = buildHBarGeometry({
      ...BASE,
      rows: [SESSENTA],
      scaleFloor: 100,
    });
    const ateCem = buildHBarGeometry({
      ...BASE,
      rows: [SESSENTA, { label: "Penta", value: 100, color: "#000" }],
    });

    expect(comPiso.rows[0].barWidth).toBeCloseTo(ateCem.rows[0].barWidth);
    expect(comPiso.reference).toBeNull();
  });

  it("keeps a scale that already passes the floor", () => {
    const rows = [{ label: "BCG", value: 115, color: "#000" }];

    expect(
      buildHBarGeometry({ ...BASE, rows, scaleFloor: 100 }).rows[0].barWidth,
    ).toBeCloseTo(buildHBarGeometry({ ...BASE, rows }).rows[0].barWidth);
  });
});

describe("buildHBarGeometry bar size", () => {
  // Barras grossas da população das UCs (Figma: linhas de 92 px, barra de 76).
  it("uses the given row and bar heights", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
      size: { row: 92, bar: 76 },
    });

    expect(geometry.rows[0].barHeight).toBe(76);
    expect(geometry.rows[1].y).toBe(4 + 92 + 8);
    expect(geometry.height).toBe(4 * 2 + 92 * 2);
  });

  it("keeps the 34/22 rows by default", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
    });

    expect(geometry.rows[0].barHeight).toBe(22);
    expect(geometry.height).toBe(4 * 2 + 34 * 2);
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

const UFS = [
  { label: "PE", value: 13428, color: "#F79339" },
  { label: "BA", value: 11647, color: "#F79339" },
  { label: "PI", value: 1883, color: "#F79339" },
];

// Geometria de antes dos valores negativos (medida em 03/12/2026): os painéis
// só com positivos não podem mudar.
const pick = ({ y, barX, barWidth, valueX, centerY }: HBarGeometry) => ({
  y,
  barX,
  barWidth,
  valueX,
  centerY,
});

describe("buildHBarGeometry sem valores negativos", () => {
  it("keeps the geometry of before, with the zero at the bar start", () => {
    const geometry = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: UFS,
      reference: 7000,
    });

    expect(geometry.height).toBe(110);
    expect(geometry.reference?.x).toBeCloseTo(269.125);
    expect(geometry.rows.map(pick)).toEqual([
      { y: 10, barX: 130, barWidth: 266.8815, valueX: 402.8815, centerY: 21 },
      {
        y: 44,
        barX: 130,
        barWidth: 231.484125,
        valueX: 367.484125,
        centerY: 55,
      },
      {
        y: 78,
        barX: 130,
        barWidth: expect.closeTo(37.424625),
        valueX: 173.424625,
        centerY: 89,
      },
    ]);
    geometry.rows.forEach((row) => {
      expect(row.zeroX).toBe(row.barX);
      expect(row.valueAnchor).toBe("start");
    });
  });

  it("keeps the labels-above geometry of before", () => {
    const geometry = buildHBarGeometry({
      width: 360,
      labelWidth: 104,
      rows: UFS,
      labelsAbove: true,
    });

    expect(geometry.rows.map(pick)).toEqual([
      {
        y: 22,
        barX: 0,
        barWidth: expect.closeTo(258.489),
        valueX: expect.closeTo(264.489),
        centerY: 29,
      },
      {
        y: 64,
        barX: 0,
        barWidth: expect.closeTo(224.20475),
        valueX: expect.closeTo(230.20475),
        centerY: 71,
      },
      {
        y: 106,
        barX: 0,
        barWidth: expect.closeTo(36.24775),
        valueX: expect.closeTo(42.24775),
        centerY: 113,
      },
    ]);
  });
});

describe("buildHBarGeometry com valores negativos", () => {
  const geometry = buildHBarGeometry({
    width: 500,
    labelWidth: 120,
    rows: [
      { label: "PE", value: 13428, color: "#F79339" },
      { label: "BA", value: -5825, color: "#A3400F" },
    ],
  });
  const [positive, negative] = geometry.rows;

  it("draws the negative bar to the left, ending at the zero line", () => {
    expect(negative.barX + negative.barWidth).toBeCloseTo(negative.zeroX);
    expect(negative.barWidth).toBeGreaterThan(0);
    expect(negative.valueAnchor).toBe("end");
    expect(negative.valueX).toBeCloseTo(negative.barX - 6);
  });

  it("starts the positive bar at the same zero line", () => {
    expect(positive.barX).toBeCloseTo(negative.zeroX);
    expect(positive.zeroX).toBe(negative.zeroX);
    expect(positive.valueAnchor).toBe("start");
  });

  it("keeps room for the negative value left of the track", () => {
    expect(negative.valueX).toBeGreaterThanOrEqual(120 + 10 + 40);
    expect(positive.valueX).toBeLessThanOrEqual(500 - 40);
  });
});

// Sexo × nível do Nível de Instrução (Nordeste 2022, gamma): quatro barras por
// sexo, com o nome do sexo uma vez por grupo.
const GROUPED = [
  { group: "Homens", label: "Fund. incompleto", value: 7_896_667, color: "#a" },
  { group: "Homens", label: "Superior", value: 1_652_930, color: "#b" },
  {
    group: "Mulheres",
    label: "Fund. incompleto",
    value: 7_513_499,
    color: "#a",
  },
  { group: "Mulheres", label: "Superior", value: 2_841_817, color: "#b" },
];

describe("buildHBarGeometry com grupos", () => {
  const size = { row: 30, bar: 26 };
  const geometry = buildHBarGeometry({
    width: 500,
    labelWidth: 70,
    rows: GROUPED,
    size,
  });

  it("dá um nome por grupo, centrado entre a primeira e a última barra", () => {
    // Homens: barras em 6 e 36 (26 de altura) → (6 + 36 + 26) / 2.
    expect(geometry.groups).toEqual([
      { label: "Homens", x: 70, centerY: 34 },
      { label: "Mulheres", x: 70, centerY: 110 },
    ]);
  });

  it("põe 16 px a mais antes do grupo seguinte e na altura", () => {
    expect(geometry.rows.map((row) => row.y)).toEqual([6, 36, 82, 112]);
    expect(geometry.height).toBe(4 * 2 + 30 * 4 + 16);
  });

  it("não tem grupos sem `group`, com a geometria de antes", () => {
    const plain = buildHBarGeometry({
      width: 500,
      labelWidth: 120,
      rows: ROWS,
    });

    expect(plain.groups).toEqual([]);
    expect(plain.height).toBe(4 * 2 + 34 * 2);
  });

  it("com o nome acima, escreve o grupo só em cima da primeira barra", () => {
    const above = buildHBarGeometry({
      width: 360,
      labelWidth: 70,
      rows: GROUPED,
      labelsAbove: true,
    });

    expect(above.rows.map((row) => row.above?.lines ?? null)).toEqual([
      ["Homens"],
      null,
      ["Mulheres"],
      null,
    ]);
    expect(above.rows[1].y).toBe(above.rows[0].y + 14 + 10);
    expect(above.groups).toEqual([]);
  });
});
