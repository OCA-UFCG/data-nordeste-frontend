import {
  DONUT_STACKED_SIZE,
  type DonutBox,
  ringBox,
} from "@/features/panels/donutChart";
import { textWidth, wrapWords } from "@/features/panels/mapPosterText";

// Legenda em tabela com o número de cada fatia (`tableAmounts` da rosca;
// `.ni-dn` do protótipo do nível de instrução): bolinha, rótulo, número em
// negrito e % em cinza, com um fio entre as linhas. Tudo dentro do SVG, em
// px de tela (o viewBox tem a largura medida), para o "Baixar imagem" levar
// a tabela como ela aparece.

// Tipografia de cada forma, em px. `gap`: entre as colunas. `countDy` e
// `shareDy`: linha de base a partir do meio da linha da tabela.
export type DonutAmountType = {
  dot: number;
  gap: number;
  label: number;
  labelLine: number;
  count: number;
  share: number;
  rowHeight: number;
  countDy: number;
  shareDy: number;
};

// Ao lado da rosca (protótipo, `.ni-dn li`): número e % lado a lado.
export const DONUT_AMOUNT_SIDE_TYPE: DonutAmountType = {
  dot: 14,
  gap: 12,
  label: 15,
  labelLine: 20,
  count: 20,
  share: 14,
  rowHeight: 56,
  countDy: 7,
  shareDy: 5,
};

// Embaixo da rosca (Figma mobile `19429:210072`): o % desce para baixo do
// número, que divide a linha com o rótulo.
export const DONUT_AMOUNT_STACKED_TYPE: DonutAmountType = {
  dot: 14,
  gap: 8,
  label: 14,
  labelLine: 18,
  count: 16,
  share: 12,
  rowHeight: 56,
  countDy: -3,
  shareDy: 14,
};

// INTENTIONAL: maior que o `TABLE_SIDE_MIN_WIDTH` (520) da tabela só com %.
// Com número e % ao lado, abaixo de 720 px a coluna do rótulo fica estreita
// demais para "Fundamental incompleto" e a tabela desce para baixo da rosca.
export const DONUT_AMOUNT_SIDE_MIN_WIDTH = 720;

// Grid do protótipo: rosca em 5fr, tabela em 7fr, 32 px entre elas; o anel
// chega a 330 px (o SVG de 340 px com o anel de 292 em 300).
const SIDE_GAP = 32;
const SIDE_RING_MAX = 330;
const SHARE_COLUMN = 72;
const PAD_Y = 8;
const STACKED_GAP = 16;
const ROW_PAD_Y = 8;
const LABEL_MAX_LINES = 2;

// No protótipo o anel tem 292 px, "34,5 Mi" 34 px e "adultos" 14 px; o furo
// cresce e encolhe com o anel nessa proporção.
const PROTOTYPE_RING = 292;
const MIN_CAPTION_FONT = 12;

export type DonutAmountColumns = {
  left: number;
  right: number;
  dotCx: number;
  labelX: number;
  labelWidth: number;
  countRight: number;
};

export type DonutAmountRow = {
  top: number;
  height: number;
  lines: string[];
  mid: number;
  labelY: number;
  countY: number;
  shareY: number;

  // Fio cinza embaixo da linha; a última não tem.
  dividerY: number | null;
};

export type DonutAmountCenter = {
  x: number;
  valueY: number;
  captionY: number;
  valueFont: number;
  captionFont: number;
};

export type DonutAmountTableLayout = {
  width: number;
  height: number;
  stacked: boolean;
  type: DonutAmountType;
  donut: DonutBox;
  center: DonutAmountCenter;
  columns: DonutAmountColumns;
  rows: DonutAmountRow[];
};

const amountCenter = (box: DonutBox): DonutAmountCenter => {
  const ratio = box.size / PROTOTYPE_RING;
  const middle = box.y + box.size / 2;

  return {
    x: box.x + box.size / 2,
    valueY: middle - 2 * ratio,
    captionY: middle + 22 * ratio,
    valueFont: Math.round(34 * ratio),
    captionFont: Math.max(MIN_CAPTION_FONT, Math.round(14 * ratio)),
  };
};

// Ao lado, o % tem coluna própria de 72 px à direita do número; empilhado,
// número e % dividem a coluna da direita. O rótulo fica com o que sobra.
const amountColumns = (
  left: number,
  width: number,
  type: DonutAmountType,
  amounts: readonly string[],
  stacked: boolean,
): DonutAmountColumns => {
  const right = left + width;
  const countRight = stacked ? right : right - SHARE_COLUMN - type.gap;
  const countWidth = Math.max(
    0,
    ...amounts.map((amount) => textWidth(amount, type.count, 600)),
  );
  const labelX = left + type.dot + type.gap;

  return {
    left,
    right,
    dotCx: left + type.dot / 2,
    labelX,
    labelWidth: countRight - countWidth - type.gap - labelX,
    countRight,
  };
};

const wrapAmountLabels = (
  labels: readonly string[],
  columns: DonutAmountColumns,
  type: DonutAmountType,
): string[][] =>
  labels.map((label) =>
    wrapWords(label, columns.labelWidth, type.label, 400, LABEL_MAX_LINES),
  );

// Linha de 56 px; um rótulo em duas linhas pode pedir mais.
const amountRowHeight = (lines: readonly string[], type: DonutAmountType) =>
  Math.max(type.rowHeight, lines.length * type.labelLine + 2 * ROW_PAD_Y);

const tableHeightOf = (wrapped: readonly string[][], type: DonutAmountType) =>
  wrapped.reduce((sum, lines) => sum + amountRowHeight(lines, type), 0);

// O rótulo fica centrado na linha: com duas linhas, a primeira sobe meia.
const amountRow = (
  lines: string[],
  top: number,
  type: DonutAmountType,
  last: boolean,
): DonutAmountRow => {
  const height = amountRowHeight(lines, type);
  const mid = top + height / 2;
  const labelShift = ((lines.length - 1) * type.labelLine) / 2;

  return {
    top,
    height,
    lines,
    mid,
    labelY: mid - labelShift + Math.round(type.label * 0.35),
    countY: mid + type.countDy,
    shareY: mid + type.shareDy,
    dividerY: last ? null : top + height - 0.5,
  };
};

const amountRows = (
  wrapped: string[][],
  top: number,
  type: DonutAmountType,
): DonutAmountRow[] => {
  let y = top;

  return wrapped.map((lines, index) => {
    const row = amountRow(lines, y, type, index === wrapped.length - 1);

    y += row.height;

    return row;
  });
};

type AmountTableInput = {
  width: number;
  labels: readonly string[];
  amounts: readonly string[];
};

// A tabela antes de ganhar a posição vertical: colunas, rótulos quebrados e
// a altura total, que decide onde ela começa.
type AmountTablePart = {
  type: DonutAmountType;
  columns: DonutAmountColumns;
  wrapped: string[][];
  height: number;
};

const amountTablePart = (
  left: number,
  width: number,
  input: AmountTableInput,
  stacked: boolean,
): AmountTablePart => {
  const type = stacked ? DONUT_AMOUNT_STACKED_TYPE : DONUT_AMOUNT_SIDE_TYPE;
  const columns = amountColumns(left, width, type, input.amounts, stacked);
  const wrapped = wrapAmountLabels(input.labels, columns, type);

  return { type, columns, wrapped, height: tableHeightOf(wrapped, type) };
};

type AmountLayoutParts = {
  width: number;
  height: number;
  stacked: boolean;
  donut: DonutBox;
  table: AmountTablePart;
  tableTop: number;
};

const assembleAmountLayout = ({
  table,
  tableTop,
  ...frame
}: AmountLayoutParts): DonutAmountTableLayout => ({
  ...frame,
  type: table.type,
  center: amountCenter(frame.donut),
  columns: table.columns,
  rows: amountRows(table.wrapped, tableTop, table.type),
});

// Rosca centrada na coluna de 5fr; ela e a tabela centradas na altura.
const sideAmountLayout = (input: AmountTableInput): DonutAmountTableLayout => {
  const donutColumn = ((input.width - SIDE_GAP) * 5) / 12;
  const size = Math.min(SIDE_RING_MAX, donutColumn);
  const tableX = donutColumn + SIDE_GAP;
  const table = amountTablePart(tableX, input.width - tableX, input, false);
  const content = Math.max(size, table.height);
  const donutY = PAD_Y + (content - size) / 2;

  return assembleAmountLayout({
    width: input.width,
    height: content + 2 * PAD_Y,
    stacked: false,
    donut: ringBox((donutColumn - size) / 2, donutY, size),
    table,
    tableTop: PAD_Y + (content - table.height) / 2,
  });
};

const stackedAmountLayout = (
  input: AmountTableInput,
): DonutAmountTableLayout => {
  const size = Math.min(DONUT_STACKED_SIZE, input.width);
  const table = amountTablePart(0, input.width, input, true);
  const tableTop = size + STACKED_GAP;

  return assembleAmountLayout({
    width: input.width,
    height: tableTop + table.height,
    stacked: true,
    donut: ringBox((input.width - size) / 2, 0, size),
    table,
    tableTop,
  });
};

/**
 * Geometria da rosca com a legenda em tabela com número e % (`tableAmounts`),
 * para a largura medida: a rosca à esquerda e a tabela até a borda direita
 * quando `width >= DONUT_AMOUNT_SIDE_MIN_WIDTH`, senão a rosca de 220 px em
 * cima e a tabela embaixo. `amounts` são os números já formatados: a coluna
 * deles tem a largura do maior, e o rótulo quebra em até 2 linhas no resto.
 *
 * @example buildDonutAmountTableLayout({ width: 1232, labels: ["Médio completo"], amounts: ["10.208.364"] }).columns.left // 532
 */
export const buildDonutAmountTableLayout = (
  input: AmountTableInput,
): DonutAmountTableLayout =>
  input.width >= DONUT_AMOUNT_SIDE_MIN_WIDTH
    ? sideAmountLayout(input)
    : stackedAmountLayout(input);
