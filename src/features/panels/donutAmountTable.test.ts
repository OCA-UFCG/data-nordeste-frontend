import { describe, expect, it } from "vitest";
import {
  buildDonutAmountTableLayout,
  DONUT_AMOUNT_SIDE_MIN_WIDTH,
  DONUT_AMOUNT_SIDE_TYPE,
  DONUT_AMOUNT_STACKED_TYPE,
} from "@/features/panels/donutAmountTable";
import { DONUT_STACKED_SIZE } from "@/features/panels/donutChart";

// Nordeste em 2022 no gamma (07/12/2026), os números do Figma do nível de
// instrução.
const LABELS = [
  "Fundamental incompleto",
  "Fundamental completo",
  "Médio completo",
  "Superior completo",
];
const AMOUNTS = ["15.410.166", "4.415.858", "10.208.364", "4.494.747"];

const layoutAt = (width: number) =>
  buildDonutAmountTableLayout({ width, labels: LABELS, amounts: AMOUNTS });

describe("buildDonutAmountTableLayout ao lado da rosca", () => {
  it("divide a largura em 5fr e 7fr com 32 px e leva a tabela até a borda", () => {
    const layout = layoutAt(1232);

    // (1232 - 32) * 5/12 = 500 px de coluna da rosca.
    expect(layout.stacked).toBe(false);
    expect(layout.width).toBe(1232);
    expect(layout.columns.left).toBe(532);
    expect(layout.columns.right).toBe(1232);
    expect(layout.columns.countRight).toBe(1232 - 72 - 12);
  });

  it("limita o anel a 330 px, centrado na coluna da rosca", () => {
    const { donut, center } = layoutAt(1232);

    expect(donut.size).toBe(330);
    expect(donut.x).toBe((500 - 330) / 2);
    expect(center.x).toBe(250);
    expect(center.valueFont).toBe(38);
    expect(center.captionFont).toBe(16);
  });

  it("empilha linhas de 56 px centradas na altura do anel", () => {
    const { rows, height, type } = layoutAt(1232);

    expect(type).toBe(DONUT_AMOUNT_SIDE_TYPE);
    expect(height).toBe(330 + 16);
    expect(rows.map((row) => row.height)).toEqual([56, 56, 56, 56]);
    expect(rows[0].top).toBe(8 + (330 - 4 * 56) / 2);
    expect(rows[1].top - rows[0].top).toBe(56);
  });

  it("põe um fio embaixo de cada linha, menos da última", () => {
    const { rows } = layoutAt(1232);

    expect(rows.map((row) => row.dividerY)).toEqual([
      rows[0].top + 55.5,
      rows[1].top + 55.5,
      rows[2].top + 55.5,
      null,
    ]);
  });

  it("deixa os rótulos numa linha quando há espaço", () => {
    const { rows } = layoutAt(DONUT_AMOUNT_SIDE_MIN_WIDTH);

    expect(rows.map((row) => row.lines)).toEqual(
      LABELS.map((label) => [label]),
    );
  });
});

describe("buildDonutAmountTableLayout embaixo da rosca", () => {
  it("desce a tabela abaixo de DONUT_AMOUNT_SIDE_MIN_WIDTH", () => {
    expect(layoutAt(DONUT_AMOUNT_SIDE_MIN_WIDTH).stacked).toBe(false);
    expect(layoutAt(DONUT_AMOUNT_SIDE_MIN_WIDTH - 1).stacked).toBe(true);
  });

  it("centra o anel de 220 px e põe a tabela na largura toda", () => {
    const layout = layoutAt(313);

    expect(layout.type).toBe(DONUT_AMOUNT_STACKED_TYPE);
    expect(layout.donut.size).toBe(DONUT_STACKED_SIZE);
    expect(layout.donut.x).toBe((313 - DONUT_STACKED_SIZE) / 2);
    expect(layout.columns).toMatchObject({ left: 0, right: 313 });
    expect(layout.rows[0].top).toBeGreaterThan(DONUT_STACKED_SIZE);
  });

  it("põe o % embaixo do número, na mesma coluna", () => {
    const { columns, rows } = layoutAt(313);

    expect(columns.countRight).toBe(columns.right);
    expect(rows[0].shareY).toBeGreaterThan(rows[0].countY);
    expect(rows[3].dividerY).toBeNull();
  });

  it("quebra um rótulo longo em duas linhas centradas na linha de 56 px", () => {
    const layout = buildDonutAmountTableLayout({
      width: 240,
      labels: ["Sem instrução e fundamental incompleto", "Médio completo"],
      amounts: ["15.410.166", "10.208.364"],
    });
    const [wrapped, single] = layout.rows;

    // Duas linhas de 18 px mais 8 px de folga em cima e embaixo cabem em 56.
    expect(wrapped.lines).toHaveLength(2);
    expect(wrapped.height).toBe(56);
    expect(single.top - wrapped.top).toBe(56);
    expect(single.labelY - wrapped.labelY).toBe(56 + 18 / 2);
  });
});
