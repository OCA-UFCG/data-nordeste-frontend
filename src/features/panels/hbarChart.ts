import { buildZeroAxis } from "@/features/panels/zeroAxis";

// `shortLabel`: o nome no gráfico estreito (celular), quando o inteiro não cabe.
export type HBarRow = {
  label: string;
  shortLabel?: string;
  value: number;
  color: string;
};

export type HBarChartInput = {
  width: number;
  rows: readonly HBarRow[];

  // Linha tracejada vertical (ex.: a média nacional). Entra no eixo.
  reference?: number;

  // Largura da coluna dos nomes, à esquerda das barras.
  labelWidth: number;

  // Espaço à direita da barra mais longa para o valor (e a nota dele, se
  // houver). Sem ele, `VALUE_ROOM`.
  valueRoom?: number;
};

export type HBarGeometry = HBarRow & {
  y: number;
  barX: number;
  barWidth: number;
  barHeight: number;
  labelX: number;
  valueX: number;
  centerY: number;
};

export type HBarChartGeometry = {
  width: number;
  height: number;
  rows: HBarGeometry[];
  reference: { x: number; y1: number; y2: number } | null;
};

const ROW_HEIGHT = 34;
const BAR_HEIGHT = 22;
const LABEL_GAP = 10;

// Espaço à direita para o rótulo do valor depois da barra mais longa.
const VALUE_ROOM = 52;
const TOP = 4;

type HBarScale = {
  barX: number;
  labelX: number;
  xOf: (value: number) => number;
};

const hbarScale = (input: HBarChartInput): HBarScale => {
  const highest = Math.max(
    input.reference ?? 0,
    ...input.rows.map((row) => row.value),
  );
  const axis = buildZeroAxis(highest);
  const barX = input.labelWidth + LABEL_GAP;
  const track = Math.max(
    1,
    input.width - barX - (input.valueRoom ?? VALUE_ROOM),
  );

  return {
    barX,
    labelX: input.labelWidth,
    xOf: (value) => barX + (track * value) / axis.max,
  };
};

const hbarRow = (
  row: HBarRow,
  index: number,
  scale: HBarScale,
): HBarGeometry => {
  const y = TOP + ROW_HEIGHT * index + (ROW_HEIGHT - BAR_HEIGHT) / 2;
  const end = scale.xOf(row.value);

  return {
    ...row,
    y,
    barX: scale.barX,
    barWidth: end - scale.barX,
    barHeight: BAR_HEIGHT,
    labelX: scale.labelX,
    valueX: end + 6,
    centerY: y + BAR_HEIGHT / 2,
  };
};

/**
 * Geometria SVG de barras horizontais, uma por linha, com o valor depois da
 * barra e uma linha de referência opcional. O eixo começa em zero e cobre o
 * maior valor e a referência (`buildZeroAxis`).
 *
 * @example buildHBarGeometry({ width: 500, labelWidth: 120, rows: [{ label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" }], reference: 7 }).reference?.x
 */
export const buildHBarGeometry = (input: HBarChartInput): HBarChartGeometry => {
  const scale = hbarScale(input);
  const height = TOP * 2 + ROW_HEIGHT * input.rows.length;
  const { reference } = input;

  return {
    width: input.width,
    height,
    rows: input.rows.map((row, index) => hbarRow(row, index, scale)),
    reference:
      reference === undefined
        ? null
        : { x: scale.xOf(reference), y1: 0, y2: height },
  };
};

// Largura média de um caractere a 12 px na fonte dos gráficos (Inter).
const LABEL_CHAR_WIDTH = 6.4;

/**
 * O nome da barra cortado com "…" para caber em `maxWidth` px: texto em SVG
 * não quebra linha. A estimativa usa a largura média de um caractere; o nome
 * inteiro fica no tooltip.
 *
 * @example fitHBarLabel("Central de Gestão em Saúde", 120) // "Central de Gestão …"
 */
export const fitHBarLabel = (label: string, maxWidth: number): string => {
  const maxChars = Math.floor(maxWidth / LABEL_CHAR_WIDTH);

  if (label.length <= maxChars) return label;

  return `${label.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
};
