import { buildZeroAxis } from "@/features/panels/zeroAxis";

// Um grupo do eixo x (um censo, uma faixa etária) com um valor por série, na
// ordem das séries; null = sem dado (não desenha coluna).
export type ColumnGroup = {
  label: string;

  // Rótulo do eixo quando o gráfico é estreito ("60+" em vez de "60 anos ou mais").
  shortLabel?: string;
  values: readonly (number | null)[];
};

export type ColumnChartInput = {
  width: number;
  height: number;
  groups: readonly ColumnGroup[];

  // Séries visíveis, por índice (a legenda esconde as outras). Sem ele, todas.
  visible?: readonly boolean[];

  // Teto mínimo do eixo (ex.: 50 para taxas em %), para o eixo não encolher
  // num recorte com valores baixos. Sem ele, o eixo segue o maior valor.
  minMax?: number;
} & ColumnGeometryLook;

// Opções de desenho de um painel só (a mortalidade infantil segue o Figma).
// Sem elas, o desenho de sempre: os outros painéis não mudam. `columnWidth`:
// largura fixa da coluna de série única (64 px na série da mortalidade); num
// vão estreito (celular), encolhe para caber.
export type ColumnGeometryLook = {
  columnWidth?: number;

  // Marcas do eixo escolhidas pelo painel ("0, 10, 20"); o teto é a maior.
  // Se um valor passar dela, volta o eixo automático.
  ticks?: readonly number[];

  // Sem eixo de valores à esquerda: o desenho começa na borda.
  hideValueAxis?: boolean;

  // Largura reservada ao eixo de valores (padrão: 44 px). O Figma mobile da
  // mortalidade usa um eixo estreito para sobrar espaço às colunas.
  valueAxisWidth?: number;
};

// Opções de desenho completas de um painel: as da geometria e as do SVG (sem
// grade, valor dentro da coluna, tamanhos de fonte). `narrow` troca algumas
// delas quando o gráfico fica estreito (`COLUMN_NARROW_WIDTH`), como o Figma
// mobile, que usa fontes e colunas menores para os rótulos não se tocarem.
export type ColumnLookBase = ColumnGeometryLook & {
  hideGrid?: boolean;
  valuesInside?: boolean;
  valueFontSize?: number;
  groupFontSize?: number;
};

export type ColumnChartLook = ColumnLookBase & { narrow?: ColumnLookBase };

/**
 * As opções de desenho para a largura atual: abaixo de `COLUMN_NARROW_WIDTH`,
 * as de `narrow` por cima das de sempre.
 *
 * @example resolveColumnLook({ valueFontSize: 12, narrow: { valueFontSize: 9 } }, 329).valueFontSize // 9
 */
export const resolveColumnLook = (
  look: ColumnChartLook,
  width: number,
): ColumnLookBase => {
  const { narrow, ...base } = look;
  if (!narrow || width >= COLUMN_NARROW_WIDTH) return base;

  return { ...base, ...narrow };
};

export type ColumnRect = {
  group: number;
  series: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value: number;
};

export type ColumnChartGeometry = {
  width: number;
  height: number;
  base: number;
  plot: { x1: number; x2: number };
  ticks: { y: number; value: number }[];
  groups: { x: number; label: string }[];
  columns: ColumnRect[];
};

// Margens do desenho: o eixo à esquerda, o rótulo do valor acima da coluna e
// o do grupo abaixo da base.
const PAD = { left: 44, right: 8, top: 22, bottom: 28 };
const PAD_LEFT_WITHOUT_AXIS = 0;

const padLeft = (input: ColumnChartInput) =>
  input.hideValueAxis
    ? PAD_LEFT_WITHOUT_AXIS
    : input.valueAxisWidth ?? PAD.left;

// Fração máxima do vão que uma coluna de largura fixa pode ocupar.
const FIXED_MAX_SHARE = 0.9;

// Abaixo disso, os grupos usam `shortLabel`.
export const COLUMN_NARROW_WIDTH = 560;

// O grupo ocupa até 72% do vão; coluna de série única fica estreita.
const GROUP_SHARE = 0.72;
const SINGLE_MAX_WIDTH = 120;
const COLUMN_GAP = 1;

const visibleSeries = (input: ColumnChartInput): number[] => {
  const count = input.groups[0]?.values.length ?? 0;

  return Array.from({ length: count }, (_, index) => index).filter(
    (index) => input.visible?.[index] ?? true,
  );
};

const highestValue = (input: ColumnChartInput, series: number[]): number =>
  Math.max(
    input.minMax ?? 0,
    ...input.groups.flatMap((group) =>
      series.map((index) => group.values[index] ?? 0),
    ),
  );

// Marcas do painel quando cobrem todos os valores; senão, o eixo automático.
const buildAxis = (input: ColumnChartInput, highest: number) => {
  const top = input.ticks?.[input.ticks.length - 1];

  if (top === undefined || highest > top) return buildZeroAxis(highest);

  return { max: top, ticks: [...(input.ticks ?? [])] };
};

type ColumnScale = {
  slot: number;
  columnWidth: number;
  y: (value: number) => number;
  groupLeft: (group: number) => number;
};

const singleColumnWidth = (input: ColumnChartInput, slot: number) =>
  input.columnWidth === undefined
    ? Math.min(SINGLE_MAX_WIDTH, slot * 0.56)
    : Math.min(input.columnWidth, slot * FIXED_MAX_SHARE);

const columnScale = (
  input: ColumnChartInput,
  seriesCount: number,
  axisMax: number,
): ColumnScale => {
  const left = padLeft(input);
  const plotWidth = input.width - left - PAD.right;
  const plotHeight = input.height - PAD.top - PAD.bottom;
  const slot = plotWidth / Math.max(1, input.groups.length);
  const groupWidth =
    seriesCount === 1 ? singleColumnWidth(input, slot) : slot * GROUP_SHARE;
  const columnWidth = groupWidth / Math.max(1, seriesCount) - COLUMN_GAP;

  return {
    slot,
    columnWidth,
    y: (value) => PAD.top + plotHeight * (1 - value / axisMax),
    groupLeft: (group) =>
      left + slot * group + (slot - groupWidth) / 2 + COLUMN_GAP / 2,
  };
};

// `position`: a ordem da série entre as visíveis, que define o x no grupo.
type ColumnSlot = { group: number; series: number; position: number };

const columnRect = (
  slot: ColumnSlot,
  value: number,
  scale: ColumnScale,
): ColumnRect => {
  const y = scale.y(value);
  const offset = slot.position * (scale.columnWidth + COLUMN_GAP);

  return {
    group: slot.group,
    series: slot.series,
    x: scale.groupLeft(slot.group) + offset,
    y,
    width: scale.columnWidth,
    height: scale.y(0) - y,
    value,
  };
};

const buildColumns = (
  input: ColumnChartInput,
  series: number[],
  scale: ColumnScale,
): ColumnRect[] =>
  input.groups.flatMap((group, groupIndex) =>
    series.flatMap((seriesIndex, position) => {
      const value = group.values[seriesIndex];
      const slot = { group: groupIndex, series: seriesIndex, position };

      return value === null || value === undefined
        ? []
        : [columnRect(slot, value, scale)];
    }),
  );

const groupLabel = (group: ColumnGroup, narrow: boolean): string =>
  narrow && group.shortLabel ? group.shortLabel : group.label;

/**
 * Geometria SVG de um gráfico de colunas, agrupadas ou de série única, com
 * eixo a partir de zero (`buildZeroAxis`). Séries escondidas saem do desenho
 * e do eixo.
 *
 * @example buildColumnGeometry({ width: 600, height: 240, groups: [{ label: "2022", values: [6.1] }] }).columns[0].value // 6.1
 */
export const buildColumnGeometry = (
  input: ColumnChartInput,
): ColumnChartGeometry => {
  const series = visibleSeries(input);
  const axis = buildAxis(input, highestValue(input, series));
  const scale = columnScale(input, series.length, axis.max);
  const narrow = input.width < COLUMN_NARROW_WIDTH;
  const left = padLeft(input);

  return {
    width: input.width,
    height: input.height,
    base: scale.y(0),
    plot: { x1: left, x2: input.width - PAD.right },
    ticks: axis.ticks.map((value) => ({ y: scale.y(value), value })),
    groups: input.groups.map((group, index) => ({
      x: left + scale.slot * (index + 0.5),
      label: groupLabel(group, narrow),
    })),
    columns: buildColumns(input, series, scale),
  };
};
