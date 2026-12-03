import {
  buildCategoryAxis,
  type CategoryAxis,
  highestPlottedValue,
  visibleSeriesIndexes,
} from "@/features/panels/categoryAxis";
import { linePath, smoothLinePath } from "@/features/panels/svgPath";

// Valores de uma série, um por categoria (ano), na ordem das categorias;
// null = sem dado naquele ano (a linha não passa por ele).
export type LineValues = readonly (number | null)[];

// Eixo x proporcional ao tempo (o acumulado das Unidades de Conservação, como
// no Power BI): `positions` é o ano de cada categoria e `ticks` os anos
// rotulados no eixo ("1950", "1960"…). Os pontos se ligam com retas.
export type LineTimeAxis = {
  positions: readonly number[];
  ticks: readonly number[];

  // Marcas do gráfico estreito (celular, abaixo de `LINE_NARROW_WIDTH`):
  // menos anos para os rótulos não se encostarem. Sem elas, `ticks`.
  narrowTicks?: readonly number[];
};

// Abaixo desta largura o gráfico é "estreito" (celular).
export const LINE_NARROW_WIDTH = 520;

export type LineChartInput = {
  width: number;
  height: number;
  categories: readonly string[];
  series: readonly LineValues[];

  // Séries visíveis, por índice (a legenda esconde as outras). Sem ele, todas.
  visible?: readonly boolean[];

  // Teto mínimo do eixo, como no gráfico de colunas. Para contagens, 4 (um
  // por intervalo) impede passos fracionários: com máximo 1, o eixo ia de
  // 0,25 em 0,25 e os rótulos inteiros saíam "0, 0, 1, 1, 1".
  minMax?: number;

  // Sem ele, uma categoria por vão igual, como sempre.
  timeAxis?: LineTimeAxis;
};

export type LinePoint = {
  series: number;
  category: number;
  x: number;
  y: number;
  value: number;
};

export type LineChartGeometry = {
  width: number;
  height: number;
  base: number;
  plot: { x1: number; x2: number };
  ticks: { y: number; value: number }[];
  categories: { x: number; label: string }[];

  // Uma curva por série visível que tenha ao menos dois anos seguidos.
  paths: { series: number; d: string }[];

  // A mesma curva fechada até a base, para pintar a área sob ela (só o
  // gráfico com `area` a desenha).
  areas: { series: number; d: string }[];

  // Um marcador por valor não nulo das séries visíveis.
  points: LinePoint[];
};

const highestValue = (input: LineChartInput, series: number[]): number =>
  highestPlottedValue(
    series.flatMap((index) => input.series[index]),
    input.minMax,
  );

const seriesPoints = (
  values: LineValues,
  series: number,
  axis: CategoryAxis,
): LinePoint[] =>
  values.flatMap((value, category) =>
    value === null
      ? []
      : [{ series, category, x: axis.x(category), y: axis.y(value), value }],
  );

/**
 * Trechos de anos seguidos com dado: a linha só liga vizinhos, então um ano
 * nulo no meio quebra a curva em dois (e um ano isolado fica só com o
 * marcador).
 *
 * @example lineRuns([{ category: 0 }, { category: 1 }, { category: 3 }]) // [[{ category: 0 }, { category: 1 }], [{ category: 3 }]]
 */
export const lineRuns = <Point extends { category: number }>(
  points: readonly Point[],
): Point[][] =>
  points.reduce<Point[][]>((runs, point) => {
    const run = runs.at(-1);

    if (run && run.at(-1)!.category === point.category - 1) run.push(point);
    else runs.push([point]);

    return runs;
  }, []);

// INTENTIONAL: no eixo de tempo, retas: a curva suavizada passa do ponto
// quando os vãos são muito desiguais (1961 → 1979 ao lado de 1979 → 1980).
const seriesPath = (points: readonly LinePoint[], straight: boolean): string =>
  lineRuns(points)
    .filter((run) => run.length > 1)
    .map(straight ? linePath : smoothLinePath)
    .join("");

/**
 * Área sob a curva: cada trecho de anos seguidos fechado até a base.
 *
 * @example seriesArea([{ x: 0, y: 10 }, { x: 10, y: 0 }], 20) // "M0.0 10.0C5.0 10.0 5.0 0.0 10.0 0.0L10.0 20.0L0.0 20.0Z"
 */
export const seriesArea = (
  points: readonly Pick<LinePoint, "x" | "y" | "category">[],
  base: number,
): string =>
  lineRuns(points)
    .filter((run) => run.length > 1)
    .map((run) => {
      const first = run[0];
      const last = run[run.length - 1];

      return `${smoothLinePath(run)}L${last.x.toFixed(1)} ${base.toFixed(1)}L${first.x.toFixed(1)} ${base.toFixed(1)}Z`;
    })
    .join("");

const buildLines = (
  input: LineChartInput,
  series: number[],
  axis: CategoryAxis,
): Pick<LineChartGeometry, "paths" | "areas" | "points"> => {
  const bySeries = series.map((index) =>
    seriesPoints(input.series[index], index, axis),
  );
  const shapes = (draw: (points: LinePoint[]) => string) =>
    bySeries
      .map((points, position) => ({
        series: series[position],
        d: draw(points),
      }))
      .filter((shape) => shape.d);

  return {
    paths: shapes((points) => seriesPath(points, Boolean(input.timeAxis))),
    areas: shapes((points) => seriesArea(points, axis.base)),
    points: bySeries.flat(),
  };
};

// `xOfYear`: só no eixo de tempo, para posicionar as marcas do eixo.
type TimedAxis = CategoryAxis & { xOfYear?: (year: number) => number };

// Folga nas pontas do eixo de tempo, para o primeiro e o último marcador não
// encostarem nas bordas.
const TIME_PAD = 8;

/**
 * Troca o `x` do eixo de categorias por uma escala linear no tempo, entre as
 * bordas da área do gráfico.
 *
 * @example withTimeAxis(axis, { positions: [1946, 2025], ticks: [1950] }).x(1) // borda direita menos a folga
 */
const withTimeAxis = (axis: CategoryAxis, time: LineTimeAxis): TimedAxis => {
  const first = Math.min(...time.positions);
  const span = Math.max(1, Math.max(...time.positions) - first);
  const left = axis.plot.x1 + TIME_PAD;
  const width = axis.plot.x2 - TIME_PAD - left;
  const at = (year: number) => left + ((year - first) / span) * width;

  return { ...axis, x: (index) => at(time.positions[index]), xOfYear: at };
};

const timeTicks = (input: LineChartInput, time: LineTimeAxis) =>
  input.width < LINE_NARROW_WIDTH && time.narrowTicks
    ? time.narrowTicks
    : time.ticks;

const axisLabels = (input: LineChartInput, axis: TimedAxis) =>
  input.timeAxis && axis.xOfYear
    ? timeTicks(input, input.timeAxis).map((year) => ({
        x: axis.xOfYear!(year),
        label: String(year),
      }))
    : input.categories.map((label, index) => ({ x: axis.x(index), label }));

/**
 * Geometria SVG de um gráfico de linhas por categoria (anos), com eixo a
 * partir de zero (`buildCategoryAxis`, o mesmo das colunas). Valor nulo não
 * vira ponto; séries escondidas saem do desenho e do eixo.
 *
 * @example buildLineGeometry({ width: 600, height: 240, categories: ["2022", "2023"], series: [[1561, null]] }).points[0].value // 1561
 */
export const buildLineGeometry = (input: LineChartInput): LineChartGeometry => {
  const series = visibleSeriesIndexes(input.series.length, input.visible);
  const categoryAxis = buildCategoryAxis({
    width: input.width,
    height: input.height,
    count: input.categories.length,
    highest: highestValue(input, series),
  });
  const axis: TimedAxis = input.timeAxis
    ? withTimeAxis(categoryAxis, input.timeAxis)
    : categoryAxis;

  return {
    width: input.width,
    height: input.height,
    base: axis.base,
    plot: axis.plot,
    ticks: axis.ticks,
    categories: axisLabels(input, axis),
    ...buildLines(input, series, axis),
  };
};
