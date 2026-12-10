import {
  buildCategoryAxis,
  type CategoryAxis,
  type CategoryPlotPad,
  highestPlottedValue,
  lowestPlottedValue,
  visibleSeriesIndexes,
} from "@/features/panels/categoryAxis";
import { textWidth } from "@/features/panels/mapPosterText";

// Um grupo do eixo x (um censo, uma faixa etária) com um valor por série, na
// ordem das séries; null = sem dado (não desenha coluna).
export type ColumnGroup = {
  label: string;

  // Rótulo do eixo quando o gráfico é estreito ("60+" em vez de "60 anos ou mais").
  shortLabel?: string;
  values: readonly (number | null)[];

  // Série única: cor própria da coluna (a faixa do IDHM em cada censo) e o
  // nome dela no título do tooltip ("2010 · Alto"). Sem elas, a cor da série.
  color?: string;
  hint?: string;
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

// Opções de legibilidade de um gráfico com muitas colunas (a série de 7 anos e
// os 11 estados da mortalidade infantil). Sem elas, o desenho de sempre: os
// outros painéis não mudam.
// INTENTIONAL: só entram aqui opções que evitam rótulos sobrepostos no
// celular. Medidas que só copiam o Figma (largura fixa da coluna, valor dentro
// da coluna, marcas fixas do eixo) ficaram de fora: entre o Figma e o padrão
// dos painéis, vale o padrão (revisão da #464).
// `hideValueAxis`: sem eixo de valores à esquerda, o desenho começa na borda e
// cada coluna ganha o espaço do eixo. Só faz sentido com o valor na coluna.
// `groupShare`: fração do vão que o grupo ocupa (0 a 1), sem o teto de
// `SINGLE_MAX_WIDTH`. INTENTIONAL: exceção à regra acima, só para o Nível de
// Instrução (pedido de 09/12/2026: série a 64% e faixa etária × raça a 90%,
// como no Figma). Sem ela, os outros painéis ficam com 56%/120 px e 72%.
// `plotPad`: folga acima e abaixo do desenho, que decide o espaço entre os
// ticks do eixo y. Mesma exceção, para o Nível de Instrução: sem ela, vale
// `CATEGORY_PAD` (22 em cima, 28 embaixo).
export type ColumnGeometryLook = {
  hideValueAxis?: boolean;
  groupShare?: number;
  plotPad?: CategoryPlotPad;
};

// Opções de desenho completas: as da geometria e os tamanhos de fonte.
// `narrow` troca algumas delas quando o gráfico fica estreito
// (`COLUMN_NARROW_WIDTH`), para os rótulos não se tocarem a 390 px.
export type ColumnLookBase = ColumnGeometryLook & {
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

  // Coluna abaixo da linha do zero: o rótulo do valor vai embaixo dela.
  negative: boolean;
};

export type ColumnChartGeometry = {
  width: number;
  height: number;
  base: number;

  // Borda de baixo do desenho (rótulos das categorias); igual à `base` sem
  // valores negativos.
  bottom: number;
  plot: { x1: number; x2: number };
  ticks: { y: number; value: number }[];
  groups: { x: number; label: string }[];
  columns: ColumnRect[];
};

// Abaixo disso, os grupos usam `shortLabel`.
export const COLUMN_NARROW_WIDTH = 560;

// O grupo ocupa até 72% do vão; coluna de série única fica estreita.
const GROUP_SHARE = 0.72;
const SINGLE_MAX_WIDTH = 120;
const COLUMN_GAP = 1;

const visibleSeries = (input: ColumnChartInput): number[] =>
  visibleSeriesIndexes(input.groups[0]?.values.length ?? 0, input.visible);

const plottedValues = (input: ColumnChartInput, series: number[]) =>
  input.groups.flatMap((group) => series.map((index) => group.values[index]));

type ColumnScale = {
  columnWidth: number;
  y: (value: number) => number;
  groupLeft: (group: number) => number;
};

const defaultGroupWidth = (seriesCount: number, slot: number): number =>
  seriesCount === 1
    ? Math.min(SINGLE_MAX_WIDTH, slot * 0.56)
    : slot * GROUP_SHARE;

const columnScale = (
  seriesCount: number,
  axis: CategoryAxis,
  groupShare: number | undefined,
): ColumnScale => {
  const groupWidth =
    groupShare === undefined
      ? defaultGroupWidth(seriesCount, axis.slot)
      : axis.slot * groupShare;
  const columnWidth = groupWidth / Math.max(1, seriesCount) - COLUMN_GAP;

  return {
    columnWidth,
    y: axis.y,
    groupLeft: (group) => axis.x(group) - groupWidth / 2 + COLUMN_GAP / 2,
  };
};

// `position`: a ordem da série entre as visíveis, que define o x no grupo.
type ColumnSlot = { group: number; series: number; position: number };

const columnRect = (
  slot: ColumnSlot,
  value: number,
  scale: ColumnScale,
): ColumnRect => {
  const top = scale.y(Math.max(0, value));
  const offset = slot.position * (scale.columnWidth + COLUMN_GAP);

  return {
    group: slot.group,
    series: slot.series,
    x: scale.groupLeft(slot.group) + offset,
    y: top,
    width: scale.columnWidth,
    height: scale.y(Math.min(0, value)) - top,
    value,
    negative: value < 0,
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
 * eixo que passa pelo zero (`buildSignedAxis`): coluna negativa desce da
 * linha do zero. Séries escondidas saem do desenho e do eixo.
 *
 * @example buildColumnGeometry({ width: 600, height: 240, groups: [{ label: "2022", values: [6.1] }] }).columns[0].value // 6.1
 */
export const buildColumnGeometry = (
  input: ColumnChartInput,
): ColumnChartGeometry => {
  const series = visibleSeries(input);
  const values = plottedValues(input, series);
  const axis = buildCategoryAxis({
    width: input.width,
    height: input.height,
    count: input.groups.length,
    highest: highestPlottedValue(values, input.minMax),
    lowest: lowestPlottedValue(values),
    hideValueAxis: input.hideValueAxis,
    plotPad: input.plotPad,
  });
  const narrow = input.width < COLUMN_NARROW_WIDTH;

  return {
    width: input.width,
    height: input.height,
    base: axis.base,
    bottom: axis.bottom,
    plot: axis.plot,
    ticks: axis.ticks,
    groups: input.groups.map((group, index) => ({
      x: axis.x(index),
      label: groupLabel(group, narrow),
    })),
    columns: buildColumns(
      input,
      series,
      columnScale(series.length, axis, input.groupShare),
    ),
  };
};

// Rótulo do valor nas colunas agrupadas (`.ru-b b` do protótipo): menor que o
// da série única, que tem a coluna inteira para si.
export const GROUPED_COLUMN_LABEL = { size: 11, weight: 600 } as const;

// Folga mínima entre os rótulos de duas colunas vizinhas.
const LABEL_BREATHING = 4;

/**
 * Se o rótulo do valor cabe acima de uma coluna agrupada sem invadir o da
 * vizinha (o vão entre as duas é de 1 px). Num gráfico estreito ele some, e
 * o valor continua no tooltip.
 *
 * @example columnLabelFits("27 mil", 42) // true
 */
export const columnLabelFits = (text: string, columnWidth: number): boolean =>
  textWidth(text, GROUPED_COLUMN_LABEL.size, GROUPED_COLUMN_LABEL.weight) +
    LABEL_BREATHING <=
  columnWidth + COLUMN_GAP;
