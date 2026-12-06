import {
  CATEGORY_PAD,
  visibleSeriesIndexes,
} from "@/features/panels/categoryAxis";
import { dropFloatNoise } from "@/features/panels/floatNoise";
import { buildZeroAxis } from "@/features/panels/zeroAxis";

// Uma categoria do eixo x (um mês, um ano) com um valor por série, na ordem
// das séries: empilhados na mesma coluna. Valor negativo desce a partir do
// zero (o saldo da balança comercial).
export type StackedColumnGroup = {
  label: string;

  // Rótulo do eixo quando o gráfico é estreito ("Ago" em vez de "Agosto").
  shortLabel?: string;

  // Título do tooltip ("agosto de 2026"); sem ele, `label`.
  title?: string;
  values: readonly number[];
};

export type StackedColumnInput = {
  width: number;
  height: number;
  groups: readonly StackedColumnGroup[];

  // Séries visíveis, por índice (a legenda esconde as outras). Sem ele, todas.
  visible?: readonly boolean[];
};

export type StackedSegment = {
  group: number;
  series: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
};

export type StackedColumnGeometry = {
  width: number;
  height: number;

  // Base dos rótulos das categorias: o fim do eixo, abaixo das colunas negativas.
  base: number;
  zero: number;
  plot: { x1: number; x2: number };
  ticks: { y: number; value: number }[];
  groups: { x: number; label: string }[];
  segments: StackedSegment[];
};

// Abaixo disso, as categorias usam `shortLabel`.
export const STACKED_COLUMN_NARROW_WIDTH = 560;

// A coluna ocupa 70% do vão, como no protótipo da balança.
const COLUMN_SHARE = 0.7;
const MAX_COLUMN_WIDTH = 120;

type Extent = { low: number; high: number };

// Positivos empilham para cima e negativos para baixo, cada um a partir do zero.
const stackExtent = (values: readonly number[]): Extent => ({
  low: values.reduce((sum, value) => sum + Math.min(0, value), 0),
  high: values.reduce((sum, value) => sum + Math.max(0, value), 0),
});

const visibleValues = (group: StackedColumnGroup, series: number[]) =>
  series.map((index) => group.values[index] ?? 0);

/**
 * Eixo de valores com o zero e passos redondos dos dois lados: o passo do
 * `buildZeroAxis` para a amplitude, e as pontas no múltiplo seguinte.
 *
 * @example buildSignedTicks(-0.6, 0.06) // [-0.6, -0.4, -0.2, 0, 0.2]
 */
export const buildSignedTicks = (low: number, high: number): number[] => {
  const step = buildZeroAxis(high - low).step;
  const first = Math.floor(low / step + 1e-9);
  const last = Math.max(first + 1, Math.ceil(high / step - 1e-9));

  return Array.from({ length: last - first + 1 }, (_, index) =>
    dropFloatNoise((first + index) * step),
  );
};

type Scale = { y: (value: number) => number; slot: number; left: number };

const buildScale = (input: StackedColumnInput, ticks: number[]): Scale => {
  const left = CATEGORY_PAD.left;
  const top = CATEGORY_PAD.top;
  const plotHeight = input.height - top - CATEGORY_PAD.bottom;
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const plotWidth = input.width - left - CATEGORY_PAD.right;

  return {
    left,
    slot: plotWidth / Math.max(1, input.groups.length),
    y: (value) => top + (plotHeight * (high - value)) / (high - low),
  };
};

const groupSegments = (
  group: StackedColumnGroup,
  groupIndex: number,
  series: number[],
  scale: Scale,
): StackedSegment[] => {
  const width = Math.min(MAX_COLUMN_WIDTH, scale.slot * COLUMN_SHARE);
  const x = scale.left + scale.slot * (groupIndex + 0.5) - width / 2;
  const reach = { up: 0, down: 0 };

  return series.map((seriesIndex) => {
    const value = group.values[seriesIndex] ?? 0;
    const from = value >= 0 ? reach.up : reach.down;
    const to = from + value;

    if (value >= 0) reach.up = to;
    else reach.down = to;
    const y = scale.y(Math.max(from, to));

    return {
      group: groupIndex,
      series: seriesIndex,
      x,
      y,
      width,
      height: scale.y(Math.min(from, to)) - y,
      value,
    };
  });
};

/**
 * Geometria SVG de colunas empilhadas que aceitam valores negativos (abaixo
 * do zero): a corrente comercial (exportação + importação na mesma coluna) e
 * o saldo da balança (uma série, que pode ser déficit).
 *
 * @example buildStackedColumnGeometry({ width: 600, height: 240, groups: [{ label: "Jan", values: [-0.6] }] }).segments[0].value // -0.6
 */
export const buildStackedColumnGeometry = (
  input: StackedColumnInput,
): StackedColumnGeometry => {
  const series = visibleSeriesIndexes(
    input.groups[0]?.values.length ?? 0,
    input.visible,
  );
  const extents = input.groups.map((group) =>
    stackExtent(visibleValues(group, series)),
  );
  const ticks = buildSignedTicks(
    Math.min(0, ...extents.map((extent) => extent.low)),
    Math.max(0, ...extents.map((extent) => extent.high)),
  );
  const scale = buildScale(input, ticks);
  const narrow = input.width < STACKED_COLUMN_NARROW_WIDTH;

  return {
    width: input.width,
    height: input.height,
    base: scale.y(ticks[0]),
    zero: scale.y(0),
    plot: { x1: scale.left, x2: input.width - CATEGORY_PAD.right },
    ticks: ticks.map((value) => ({ y: scale.y(value), value })),
    groups: input.groups.map((group, index) => ({
      x: scale.left + scale.slot * (index + 0.5),
      label: narrow && group.shortLabel ? group.shortLabel : group.label,
    })),
    segments: input.groups.flatMap((group, index) =>
      groupSegments(group, index, series, scale),
    ),
  };
};
