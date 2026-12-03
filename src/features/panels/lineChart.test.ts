import { describe, expect, it } from "vitest";
import {
  buildLineGeometry,
  lineRuns,
  seriesArea,
} from "@/features/panels/lineChart";

const ANOS = ["2022", "2023", "2024", "2025", "2026"];

// O perfil do Nordeste: crianças só têm dado em 2022 e 2025.
const PERFIL = [
  [1561, null, null, 500, null],
  [515, 782, 1367, 1879, 1821],
  [224, 340, 529, 631, 546],
];

const build = (visible?: boolean[]) =>
  buildLineGeometry({
    width: 600,
    height: 240,
    categories: ANOS,
    series: PERFIL,
    visible,
  });

describe("lineRuns", () => {
  it("splits the points where a category is missing", () => {
    const runs = lineRuns([
      { category: 0 },
      { category: 1 },
      { category: 3 },
      { category: 4 },
    ]);

    expect(runs.map((run) => run.map((point) => point.category))).toEqual([
      [0, 1],
      [3, 4],
    ]);
  });
});

describe("buildLineGeometry", () => {
  it("marks every non-null value and skips the missing years", () => {
    const geometry = build();

    expect(geometry.points).toHaveLength(12);
    expect(
      geometry.points
        .filter((point) => point.series === 0)
        .map((point) => point.category),
    ).toEqual([0, 3]);
  });

  it("draws no curve for a series made only of isolated points", () => {
    const geometry = build();

    expect(geometry.paths.map((path) => path.series)).toEqual([1, 2]);
    expect(geometry.paths[0].d.match(/C/g)).toHaveLength(4);
  });

  it("breaks the curve where a year has no data", () => {
    const geometry = buildLineGeometry({
      width: 600,
      height: 240,
      categories: ANOS,
      series: [[1, 2, null, 4, 5]],
    });

    expect(geometry.paths[0].d.match(/M/g)).toHaveLength(2);
  });

  it("starts the axis at zero and covers the highest visible value", () => {
    const all = build();
    const idosos = build([false, false, true]);

    expect(all.ticks[0].value).toBe(0);
    expect(all.ticks.at(-1)?.value).toBe(2000);
    expect(idosos.ticks.at(-1)?.value).toBe(800);
    expect(idosos.points.every((point) => point.series === 2)).toBe(true);
  });

  // Regressão: Passira (PE) tem no máximo 1 idoso; sem teto mínimo o eixo
  // ia de 0,25 em 0,25 e os rótulos inteiros repetiam ("0, 0, 1, 1, 1").
  it("keeps whole steps on a small count with minMax", () => {
    const geometry = buildLineGeometry({
      width: 600,
      height: 240,
      categories: ANOS,
      series: [[0, 0, 1, 1, 0]],
      minMax: 4,
    });

    expect(geometry.ticks.map((tick) => tick.value)).toEqual([0, 1, 2, 3, 4]);
  });

  it("places each point at its category center, on the value scale", () => {
    const geometry = build();
    const [first, second] = geometry.categories;
    const zero = geometry.points.find((point) => point.value === 515)!;

    expect(zero.x).toBeCloseTo(first.x);
    expect(second.x - first.x).toBeCloseTo((600 - 44 - 8) / 5);
    expect(zero.y).toBeLessThan(geometry.base);
    expect(zero.y).toBeGreaterThan(geometry.ticks.at(-1)!.y);
  });
});

describe("buildLineGeometry com eixo de tempo", () => {
  const input = {
    width: 600,
    height: 240,
    categories: ["1946", "1950", "2025"],
    series: [[10, 20, 30]],
    timeAxis: { positions: [1946, 1950, 2025], ticks: [1950, 2000] },
  };

  it("posiciona os pontos pelo ano, não em vãos iguais", () => {
    const [first, second, last] = buildLineGeometry(input).points;
    const span = last.x - first.x;

    expect((second.x - first.x) / span).toBeCloseTo(4 / 79, 5);
  });

  it("rotula o eixo só com as marcas pedidas, na posição do ano", () => {
    const geometry = buildLineGeometry(input);
    const [p1946, , p2025] = geometry.points;

    expect(geometry.categories.map((tick) => tick.label)).toEqual([
      "1950",
      "2000",
    ]);
    expect(geometry.categories[1].x).toBeCloseTo(
      p1946.x + ((2000 - 1946) / 79) * (p2025.x - p1946.x),
      5,
    );
  });

  it("liga os pontos com retas", () => {
    expect(buildLineGeometry(input).paths[0].d).not.toContain("C");
  });

  it("sem eixo de tempo, mantém os vãos iguais", () => {
    const [first, second, last] = buildLineGeometry({
      ...input,
      timeAxis: undefined,
    }).points;

    expect(second.x - first.x).toBeCloseTo(last.x - second.x, 5);
  });
});

describe("buildLineGeometry com marcas do eixo no gráfico estreito", () => {
  const input = {
    height: 240,
    categories: ["1946", "2025"],
    series: [[10, 30]],
    timeAxis: {
      positions: [1946, 2025],
      ticks: [1950, 1960, 1970],
      narrowTicks: [1950, 1970],
    },
  };
  const labels = (width: number) =>
    buildLineGeometry({ ...input, width }).categories.map((tick) => tick.label);

  it("usa as marcas estreitas abaixo de 520 px", () => {
    expect(labels(330)).toEqual(["1950", "1970"]);
  });

  it("usa as marcas de sempre no gráfico largo", () => {
    expect(labels(600)).toEqual(["1950", "1960", "1970"]);
  });
});

describe("seriesArea", () => {
  it("fecha cada trecho de anos seguidos até a base", () => {
    expect(
      seriesArea(
        [
          { x: 0, y: 10, category: 0 },
          { x: 10, y: 0, category: 1 },
        ],
        20,
      ),
    ).toBe("M0.0 10.0C5.0 10.0 5.0 0.0 10.0 0.0L10.0 20.0L0.0 20.0Z");
  });

  it("não pinta área sob ponto isolado", () => {
    expect(seriesArea([{ x: 0, y: 10, category: 0 }], 20)).toBe("");
  });

  it("a geometria traz uma área por curva", () => {
    const geometry = build();

    expect(geometry.areas.map((area) => area.series)).toEqual(
      geometry.paths.map((path) => path.series),
    );
  });
});
