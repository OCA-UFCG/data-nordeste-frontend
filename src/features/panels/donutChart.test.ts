import { describe, expect, it } from "vitest";
import {
  buildDonutGeometry,
  buildDonutSideLayout,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIDE_MIN_WIDTH,
  DONUT_SIZE,
  DONUT_STACKED_SIZE,
  DONUT_STROKE,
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

  // A tabela só com % do lixo e do esgotamento: `tableAmounts` não pode
  // mexer nela (valores de antes da tabela com número, 07/12/2026).
  it("mantém a geometria da tabela só com %", () => {
    expect(buildDonutTableLayout(labels, true)).toEqual({
      width: 604,
      height: 280,
      donutX: 0,
      legendX: 304,
      rows: [
        {
          y: 124.5,
          lines: ["Coletado no domicílio por serviço", "de limpeza"],
        },
        { y: 162.5, lines: ["Outro destino"] },
      ],
    });
    expect(buildDonutTableLayout(labels, false)).toMatchObject({
      width: 300,
      height: 353,
      donutX: 10,
      legendX: 0,
      rows: [{ y: 307 }, { y: 345 }],
    });
  });
});
