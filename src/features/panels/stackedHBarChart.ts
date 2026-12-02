import { buildZeroAxis } from "@/features/panels/zeroAxis";

// `ink`: cor do rótulo escrito dentro do trecho (`segmentLabel` do gráfico);
// sem ela, branco.
export type StackedHBarSeries = {
  key: string;
  label: string;
  color: string;
  ink?: string;
};

// Valores por série, indexados por `StackedHBarSeries.key`.
export type StackedHBarRow = { label: string; values: Record<string, number> };

export type StackedHBarChartInput = {
  width: number;
  rows: readonly StackedHBarRow[];
  series: readonly StackedHBarSeries[];

  // Largura da coluna dos nomes, à esquerda das barras.
  labelWidth: number;

  // Cada linha ocupa o trilho inteiro (a soma dela vira 100%) e o eixo vai
  // de 0 a 100: compara a composição das linhas, não o tamanho delas.
  normalize?: boolean;
};

export type StackedHBarSegment = {
  key: string;
  color: string;
  x: number;
  width: number;
  value: number;
};

export type StackedHBarGeometry = {
  label: string;
  total: number;
  y: number;
  centerY: number;
  barHeight: number;
  segments: StackedHBarSegment[];
};

export type StackedHBarChartGeometry = {
  width: number;
  height: number;
  rows: StackedHBarGeometry[];
  axis: {
    y: number;
    x1: number;
    x2: number;
    ticks: { x: number; value: number }[];
  };
};

// Medidas da caixa "Cisternas · Por município" no Figma: linha de 30 px,
// barra de 20 px e 8 px entre o nome e a barra (LABEL_GAP).
const ROW_HEIGHT = 30;
const BAR_HEIGHT = 20;
const LABEL_GAP = 8;

// Espaço à direita para o último tick ("2 mil") não sair do SVG.
const RIGHT_ROOM = 24;

// Distância entre a última linha e o eixo, e espaço para o texto dos ticks.
const AXIS_GAP = 6;
const TICK_ROOM = 22;

type Part = { series: StackedHBarSeries; value: number };

type StackedScale = {
  barX: number;
  axisEnd: number;
  axis: { max: number; ticks: number[] };
  xOf: (value: number) => number;
  normalize: boolean;
};

// Valor ausente, negativo ou não numérico conta como zero: some do empilhado.
const cleanValue = (value: number | undefined): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 0;

const positiveParts = (
  row: StackedHBarRow,
  series: readonly StackedHBarSeries[],
): Part[] =>
  series
    .map((item) => ({ series: item, value: cleanValue(row.values[item.key]) }))
    .filter((part) => part.value > 0);

const sumParts = (parts: Part[]): number =>
  parts.reduce((sum, part) => sum + part.value, 0);

const stackedScale = (input: StackedHBarChartInput): StackedScale => {
  const normalize = input.normalize ?? false;
  const highest = normalize
    ? 100
    : Math.max(
        0,
        ...input.rows.map((row) => sumParts(positiveParts(row, input.series))),
      );
  const axis = buildZeroAxis(highest);
  const barX = input.labelWidth + LABEL_GAP;
  const track = Math.max(1, input.width - barX - RIGHT_ROOM);

  return {
    barX,
    axisEnd: barX + track,
    axis,
    xOf: (value) => barX + (track * value) / axis.max,
    normalize,
  };
};

// Normalizada, cada parte vira a sua fração da linha (0 a 100).
const scaledParts = (parts: Part[], normalize: boolean): Part[] => {
  const total = sumParts(parts);

  if (!normalize || total <= 0) return parts;

  return parts.map((part) => ({ ...part, value: (100 * part.value) / total }));
};

// O x de cada segmento é o fim do anterior, então não sobra fresta entre eles.
const stackSegments = (
  parts: Part[],
  scale: StackedScale,
): StackedHBarSegment[] => {
  const segments: StackedHBarSegment[] = [];
  let offset = 0;
  let x = scale.barX;

  // O `value` do segmento é sempre o original (o rótulo e o tooltip o
  // mostram); só a largura sai da parte normalizada.
  const widths = scaledParts(parts, scale.normalize);

  parts.forEach((part, index) => {
    const share = widths[index].value;
    const width = scale.xOf(offset + share) - scale.xOf(offset);

    segments.push({
      key: part.series.key,
      color: part.series.color,
      x,
      width,
      value: part.value,
    });
    offset += share;
    x += width;
  });

  return segments;
};

const stackedRow = (
  row: StackedHBarRow,
  index: number,
  input: StackedHBarChartInput,
  scale: StackedScale,
): StackedHBarGeometry => {
  const parts = positiveParts(row, input.series);
  const y = ROW_HEIGHT * index + (ROW_HEIGHT - BAR_HEIGHT) / 2;

  return {
    label: row.label,
    total: sumParts(parts),
    y,
    centerY: y + BAR_HEIGHT / 2,
    barHeight: BAR_HEIGHT,
    segments: stackSegments(parts, scale),
  };
};

const stackedAxis = (
  scale: StackedScale,
  rowsHeight: number,
): StackedHBarChartGeometry["axis"] => ({
  y: rowsHeight + AXIS_GAP,
  x1: scale.barX,
  x2: scale.axisEnd,
  ticks: scale.axis.ticks.map((value) => ({ x: scale.xOf(value), value })),
});

/**
 * Geometria SVG de barras horizontais empilhadas: cada linha tem um segmento
 * por série, na ordem de `series`, e um eixo que começa em zero e cobre a
 * maior soma (`buildZeroAxis`). Valores ausentes ou negativos contam como zero.
 *
 * @example buildStackedHBarGeometry({ width: 500, labelWidth: 120, series: [{ key: "agua", label: "Com água", color: "#943D0C" }], rows: [{ label: "Juazeiro", values: { agua: 1200 } }] }).rows[0].segments[0].width
 */
export const buildStackedHBarGeometry = (
  input: StackedHBarChartInput,
): StackedHBarChartGeometry => {
  const scale = stackedScale(input);
  const rowsHeight = ROW_HEIGHT * input.rows.length;
  const axis = stackedAxis(scale, rowsHeight);

  return {
    width: input.width,
    height: axis.y + TICK_ROOM,
    rows: input.rows.map((row, index) => stackedRow(row, index, input, scale)),
    axis,
  };
};
