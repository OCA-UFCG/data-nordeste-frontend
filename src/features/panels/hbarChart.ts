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
} & HBarGeometryLook;

// Opções de desenho de um painel só (a mortalidade segue o Figma). Sem elas,
// o desenho de sempre: os outros painéis não mudam. `rowHeight` e
// `barHeight`: altura de cada linha e da barra dentro dela (Figma: 20 px).
export type HBarGeometryLook = {
  rowHeight?: number;
  barHeight?: number;

  // A maior barra vai até o fim da trilha, em vez do teto "redondo" do eixo.
  fitHighest?: boolean;
};

// Abaixo desta largura o gráfico é "estreito": coluna de nomes menor e, com
// `look.narrow`, as medidas do celular.
export const HBAR_NARROW_WIDTH = 520;

// Opções de desenho completas de um painel: as da geometria, o peso do valor
// e o tamanho dos textos (padrão: 600 e 12 px). `narrow` troca algumas delas
// no gráfico estreito, como o Figma mobile da mortalidade (linhas mais juntas
// e texto de 11 px).
export type HBarLookBase = HBarGeometryLook & {
  valueWeight?: number;
  fontSize?: number;

  // Nome longo em até duas linhas (`wrapHBarLabel`), como no Figma mobile da
  // mortalidade, em vez de cortado com "…" numa linha só.
  wrapLabels?: boolean;
};

export type HBarChartLook = HBarLookBase & { narrow?: HBarLookBase };

/**
 * As opções de desenho para a largura atual: abaixo de `HBAR_NARROW_WIDTH`,
 * as de `narrow` por cima das de sempre.
 *
 * @example resolveHBarLook({ rowHeight: 50, narrow: { rowHeight: 38 } }, 329).rowHeight // 38
 */
export const resolveHBarLook = (
  look: HBarChartLook,
  width: number,
): HBarLookBase => {
  const { narrow, ...base } = look;
  if (!narrow || width >= HBAR_NARROW_WIDTH) return base;

  return { ...base, ...narrow };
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

const axisMax = (input: HBarChartInput, highest: number) =>
  input.fitHighest && highest > 0 ? highest : buildZeroAxis(highest).max;

const hbarScale = (input: HBarChartInput): HBarScale => {
  const highest = Math.max(
    input.reference ?? 0,
    ...input.rows.map((row) => row.value),
  );
  const max = axisMax(input, highest);
  const barX = input.labelWidth + LABEL_GAP;
  const track = Math.max(
    1,
    input.width - barX - (input.valueRoom ?? VALUE_ROOM),
  );

  return {
    barX,
    labelX: input.labelWidth,
    xOf: (value) => barX + (track * value) / max,
  };
};

type HBarRowSize = { row: number; bar: number };

const rowSize = (input: HBarChartInput): HBarRowSize => ({
  row: input.rowHeight ?? ROW_HEIGHT,
  bar: input.barHeight ?? BAR_HEIGHT,
});

const hbarRow = (
  row: HBarRow,
  index: number,
  scale: HBarScale & { size: HBarRowSize },
): HBarGeometry => {
  const { size } = scale;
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
  const size = rowSize(input);
  const scale = { ...hbarScale(input), size };
  const height = TOP * 2 + size.row * input.rows.length;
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
