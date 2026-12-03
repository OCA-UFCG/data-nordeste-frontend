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

  // Linhas de 24 px e barras de 16 px (Figma das Unidades de Conservação:
  // 15 nomes na altura da rosca ao lado). Sem ele, 34 e 22 px.
  compact?: boolean;

  // O nome em cima da barra, à esquerda, em até duas linhas, e a barra a
  // partir da borda (Figma mobile das Unidades de Conservação). Ignora
  // `labelWidth` e `compact`.
  labelsAbove?: boolean;

  // `log`: comprimento pelo logaritmo do valor, a partir de 1 (ou da potência
  // de 10 abaixo do menor valor, se ele for menor que 1). Para rankings em
  // que o primeiro é dezenas de vezes o segundo (o ouro no valor médio da
  // exportação): na escala linear, as outras barras sumiriam.
  scale?: "linear" | "log";
};

export type HBarGeometry = HBarRow & {
  y: number;

  // Só com `labelsAbove`: as linhas do nome e a linha de base da primeira.
  above?: { lines: string[]; y: number };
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

const REGULAR = { row: 34, bar: 22 } as const;
const COMPACT = { row: 24, bar: 16 } as const;

type HBarSize = { row: number; bar: number };

const sizeOf = (input: HBarChartInput): HBarSize =>
  input.compact ? COMPACT : REGULAR;
const LABEL_GAP = 10;

// Espaço à direita para o rótulo do valor depois da barra mais longa.
const VALUE_ROOM = 52;
const TOP = 4;

type HBarScale = {
  barX: number;
  labelX: number;
  xOf: (value: number) => number;
};

// Fração do trilho de cada valor: linear a partir de zero (`buildZeroAxis`)
// ou logarítmica entre o piso e o maior valor.
const trackFraction = (
  input: HBarChartInput,
  highest: number,
): ((value: number) => number) => {
  if (input.scale !== "log") {
    const axis = buildZeroAxis(highest);

    return (value) => value / axis.max;
  }
  const positives = input.rows.map((row) => row.value).filter((v) => v > 0);
  const floor = Math.min(
    1,
    10 ** Math.floor(Math.log10(Math.min(...positives, 1))),
  );
  const span = Math.log10(Math.max(highest, floor * 10) / floor);

  return (value) => (value <= floor ? 0 : Math.log10(value / floor) / span);
};

const hbarScale = (input: HBarChartInput): HBarScale => {
  const highest = Math.max(
    input.reference ?? 0,
    ...input.rows.map((row) => row.value),
  );
  const fraction = trackFraction(input, highest);
  const barX = input.labelsAbove ? 0 : input.labelWidth + LABEL_GAP;
  const track = Math.max(
    1,
    input.width - barX - (input.valueRoom ?? VALUE_ROOM),
  );

  return {
    barX,
    labelX: input.labelWidth,
    xOf: (value) => barX + track * fraction(value),
  };
};

const hbarRow = (
  row: HBarRow,
  index: number,
  scale: HBarScale,
  size: HBarSize,
): HBarGeometry => {
  const y = TOP + size.row * index + (size.row - size.bar) / 2;
  const end = scale.xOf(row.value);

  return {
    ...row,
    y,
    barX: scale.barX,
    barWidth: end - scale.barX,
    barHeight: size.bar,
    labelX: scale.labelX,
    valueX: end + 6,
    centerY: y + size.bar / 2,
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
  if (input.labelsAbove) return buildLabelsAboveGeometry(input);
  const scale = hbarScale(input);
  const size = sizeOf(input);
  const height = TOP * 2 + size.row * input.rows.length;
  const { reference } = input;

  return {
    width: input.width,
    height,
    rows: input.rows.map((row, index) => hbarRow(row, index, scale, size)),
    reference:
      reference === undefined
        ? null
        : { x: scale.xOf(reference), y1: 0, y2: height },
  };
};

// Largura média de um caractere a 12 px na fonte dos gráficos (Inter).
const LABEL_CHAR_WIDTH = 6.4;
const LABEL_FONT_SIZE = 12;

/**
 * O nome da barra cortado com "…" para caber em `maxWidth` px: texto em SVG
 * não quebra linha. A estimativa usa a largura média de um caractere; o nome
 * inteiro fica no tooltip.
 *
 * @example fitHBarLabel("Central de Gestão em Saúde", 120) // "Central de Gestão …"
 */
export const fitHBarLabel = (
  label: string,
  maxWidth: number,
  fontSize = LABEL_FONT_SIZE,
): string => {
  const charWidth = (LABEL_CHAR_WIDTH * fontSize) / LABEL_FONT_SIZE;
  const maxChars = Math.floor(maxWidth / charWidth);

  if (label.length <= maxChars) return label;

  return `${label.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
};

const maxCharsFor = (maxWidth: number, fontSize: number) =>
  Math.floor(maxWidth / ((LABEL_CHAR_WIDTH * fontSize) / LABEL_FONT_SIZE));

// Palavras inteiras na 1ª linha enquanto cabem; o resto vai para a 2ª.
const splitAtWord = (words: string[], maxChars: number) => {
  let first = words[0];
  let index = 1;

  while (
    index < words.length &&
    `${first} ${words[index]}`.length <= maxChars
  ) {
    first = `${first} ${words[index]}`;
    index += 1;
  }

  return [first, words.slice(index).join(" ")];
};

/**
 * O nome da barra em até duas linhas que caibam em `maxWidth` px, quebrando
 * entre palavras ("Cedro de São João" / "(SE)"). O que não couber na 2ª linha
 * ganha "…"; uma palavra sozinha maior que a linha cai no corte de
 * `fitHBarLabel`. Mesma estimativa de largura dele.
 *
 * @example wrapHBarLabel("Cedro de São João (SE)", 112, 11) // ["Cedro de São João", "(SE)"]
 */
export const wrapHBarLabel = (
  label: string,
  maxWidth: number,
  fontSize = LABEL_FONT_SIZE,
): string[] => {
  const maxChars = maxCharsFor(maxWidth, fontSize);
  if (label.length <= maxChars) return [label];

  const [first, rest] = splitAtWord(label.split(" "), maxChars);
  if (!rest || first.length > maxChars) {
    return [fitHBarLabel(label, maxWidth, fontSize)];
  }

  return [first, fitHBarLabel(rest, maxWidth, fontSize)];
};

// Nome em cima da barra (`labelsAbove`): linhas de 15 px, 3 px até a barra
// de 14 px e 10 px até o próximo nome.
export const HBAR_ABOVE_LINE_HEIGHT = 15;

const ABOVE = {
  line: HBAR_ABOVE_LINE_HEIGHT,
  gap: 3,
  bar: 14,
  rowGap: 10,
  baseline: 12,
} as const;

const aboveRow = (
  row: HBarRow,
  top: number,
  scale: HBarScale,
  width: number,
): HBarGeometry => {
  const lines = wrapHBarLabel(row.label, width);
  const y = top + lines.length * ABOVE.line + ABOVE.gap;
  const end = scale.xOf(row.value);

  return {
    ...row,
    above: { lines, y: top + ABOVE.baseline },
    y,
    barX: 0,
    barWidth: end,
    barHeight: ABOVE.bar,
    labelX: 0,
    valueX: end + 6,
    centerY: y + ABOVE.bar / 2,
  };
};

const buildLabelsAboveGeometry = (input: HBarChartInput): HBarChartGeometry => {
  const scale = hbarScale(input);
  let top = TOP;
  const rows = input.rows.map((row) => {
    const geometry = aboveRow(row, top, scale, input.width);
    top = geometry.y + ABOVE.bar + ABOVE.rowGap;

    return geometry;
  });
  const height = top - ABOVE.rowGap + TOP;

  return {
    width: input.width,
    height,
    rows,
    reference:
      input.reference === undefined
        ? null
        : { x: scale.xOf(input.reference), y1: 0, y2: height },
  };
};
