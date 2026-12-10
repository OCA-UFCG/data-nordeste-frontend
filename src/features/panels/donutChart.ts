import { textWidth, wrapWords } from "@/features/panels/mapPosterText";

// Roscas do protótipo (`terrBody` da quilombola e `ruRendaBody` da rua), com a
// mesma geometria: centro em (140, 140), raio 100 no meio do anel e anel de
// 48 px. As fatias começam no topo e seguem em sentido horário.
export const DONUT_SIZE = 280;

// Rosca empilhada (abaixo de DONUT_SIDE_MIN_WIDTH) do Figma mobile: 220 px, centrada.
export const DONUT_STACKED_SIZE = 220;
export const DONUT_CENTER = 140;
export const DONUT_RADIUS = 100;
export const DONUT_STROKE = 48;

// Só o anel, sem a sobra em volta (a rosca com a legenda ao lado).
export const DONUT_RING_VIEWBOX = "16 16 248 248";

export type DonutArc = {
  index: number;
  value: number;

  // Fatia do total, de 0 a 100.
  share: number;

  // Arco no meio do anel, para desenhar com `stroke`; null quando o valor é
  // zero (não há o que desenhar, mas a fatia segue na lista com 0%).
  d: string | null;

  // Onde vai o percentual sobre o traço: no meio do arco, 4 px abaixo para o
  // texto ficar centrado na linha do anel.
  labelX: number;
  labelY: number;
};

export type DonutGeometry = { total: number; arcs: DonutArc[] };

const FULL_TURN = 2 * Math.PI;

// Ângulo 0 no topo, crescendo no sentido horário, como no protótipo.
const ringPoint = (angle: number) => ({
  x: DONUT_CENTER + DONUT_RADIUS * Math.sin(angle),
  y: DONUT_CENTER - DONUT_RADIUS * Math.cos(angle),
});

const pointAt = (angle: number): string => {
  const { x, y } = ringPoint(angle);

  return `${x.toFixed(2)} ${y.toFixed(2)}`;
};

const arcTo = (end: number, large: boolean): string =>
  `A${DONUT_RADIUS} ${DONUT_RADIUS} 0 ${large ? 1 : 0} 1 ${pointAt(end)}`;

/**
 * Caminho do arco entre dois ângulos (radianos, 0 no topo, sentido
 * horário). A volta inteira vira dois meios arcos: um arco SVG com início e
 * fim no mesmo ponto não desenha nada.
 *
 * @example donutArcPath(0, Math.PI / 2) // "M140.00 40.00A100 100 0 0 1 240.00 140.00"
 */
export const donutArcPath = (start: number, end: number): string => {
  const sweep = end - start;

  if (sweep >= FULL_TURN - 1e-9) {
    return `M${pointAt(start)}${arcTo(start + Math.PI, false)}${arcTo(start, false)}`;
  }

  return `M${pointAt(start)}${arcTo(end, sweep > Math.PI)}`;
};

const labelAt = (start: number, end: number) => {
  const { x, y } = ringPoint((start + end) / 2);

  return { labelX: Number(x.toFixed(1)), labelY: Number((y + 4).toFixed(1)) };
};

// Sem total, toda fatia fica com 0% e sem arco.
const sliceArc = (
  value: number,
  index: number,
  total: number,
  start: number,
): DonutArc => {
  const part = total > 0 ? value / total : 0;
  const end = start + part * FULL_TURN;

  return {
    index,
    value,
    share: part * 100,
    d: value > 0 ? donutArcPath(start, end) : null,
    ...labelAt(start, end),
  };
};

/**
 * Arcos de uma rosca a partir dos valores das fatias, na ordem dada, a
 * partir do topo e no sentido horário. Toda fatia ganha um arco, na mesma
 * ordem, para a legenda listá-las; com total zero (ou valores negativos, que
 * não fazem sentido numa rosca) nenhuma é desenhada.
 *
 * @example buildDonutGeometry([4865, 2135, 49266]).arcs[2].share // ~87.56
 */
export const buildDonutGeometry = (
  values: readonly number[],
): DonutGeometry => {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);
  let start = 0;
  const arcs = values.map((value, index) => {
    const arc = sliceArc(Math.max(0, value), index, total, start);

    start += (arc.share / 100) * FULL_TURN;

    return arc;
  });

  return { total, arcs };
};

// Layout "lateral" (card de cisternas): rosca de 208 px à esquerda e legenda à
// direita. Abaixo de `DONUT_SIDE_MIN_WIDTH` não há lugar para as duas, então a
// rosca sobe, centrada, e a legenda desce para a largura toda.
export const DONUT_SIDE_SIZE = 208;
export const DONUT_SIDE_GAP = 32;
export const DONUT_SIDE_LEGEND_WIDTH = 290;
export const DONUT_SIDE_LEGEND_MIN_WIDTH = 240;
export const DONUT_SIDE_MIN_WIDTH =
  DONUT_SIDE_SIZE + DONUT_SIDE_GAP + DONUT_SIDE_LEGEND_MIN_WIDTH;

// Tipografia da legenda: a mesma linha de base e recuo nos dois layouts.
export const DONUT_LEGEND_FONT = 12;
export const DONUT_LEGEND_LINE = 16;
export const DONUT_LEGEND_INDENT = 16;

const LEGEND_PAD_Y = 12;
const LEGEND_ROW_GAP = 10;
const LEGEND_MAX_LINES = 2;
const STACKED_GAP = 16;
const PERCENT_GAP = 8;

// Diâmetro externo do anel na geometria de 280 e a margem em volta dele, que
// `buildDonutGeometry` deixa para os percentuais sobre o traço.
const DONUT_RING_DIAMETER = 2 * DONUT_RADIUS + DONUT_STROKE;
const DONUT_RING_INSET = (DONUT_SIZE - DONUT_RING_DIAMETER) / 2;

// `x`, `y` e `size`: o quadrado que o anel ocupa na tela. `scale` e `inset`
// levam a geometria de 280 até ele: o layout lateral não desenha percentuais
// sobre o traço, então o anel ocupa o box inteiro, como no Figma (208 px).
export type DonutBox = {
  x: number;
  y: number;
  size: number;
  scale: number;
  inset: number;
};

/**
 * Box de um anel de `size` px com o canto em (x, y), com a escala e a margem
 * que levam a geometria de 280 até ele (layouts lateral e da tabela com número).
 *
 * @example ringBox(0, 0, 248) // { x: 0, y: 0, size: 248, scale: 1, inset: 16 }
 */
export const ringBox = (x: number, y: number, size: number): DonutBox => {
  const scale = size / DONUT_RING_DIAMETER;

  return { x, y, size, scale, inset: DONUT_RING_INSET * scale };
};

export type DonutLegendRow = { y: number; lines: string[] };

export type DonutLegendBox = {
  x: number;
  width: number;
  rows: DonutLegendRow[];
};

export type DonutSideLayout = {
  width: number;
  height: number;
  stacked: boolean;
  donut: DonutBox;
  legend: DonutLegendBox;
};

// Coluna do percentual à direita: o nome ocupa o que sobra dela.
const percentColumnWidth = (): number =>
  textWidth("100,0%", DONUT_LEGEND_FONT, 600) + PERCENT_GAP;

const wrapSideLegendLabel = (label: string, legendWidth: number): string[] =>
  wrapWords(
    label,
    legendWidth - DONUT_LEGEND_INDENT - percentColumnWidth(),
    DONUT_LEGEND_FONT,
    400,
    LEGEND_MAX_LINES,
  );

// Linhas relativas ao topo da legenda (y = 0); quem chama as desloca.
const stackLegendRows = (
  labels: readonly string[],
  legendWidth: number,
): { rows: DonutLegendRow[]; height: number } => {
  let y = 0;
  const rows = labels.map((label) => {
    const lines = wrapSideLegendLabel(label, legendWidth);
    const row = { y, lines };

    y += lines.length * DONUT_LEGEND_LINE + LEGEND_ROW_GAP;

    return row;
  });

  return { rows, height: Math.max(0, y - LEGEND_ROW_GAP) };
};

const shiftRows = (
  rows: readonly DonutLegendRow[],
  offset: number,
): DonutLegendRow[] => rows.map((row) => ({ ...row, y: row.y + offset }));

// Rosca e legenda formam um bloco centralizado no card (`justify-center` do
// Figma): a sobra de largura vira margem igual dos dois lados.
const centeredLeft = (width: number, legendWidth: number): number =>
  Math.max(0, (width - DONUT_SIDE_SIZE - DONUT_SIDE_GAP - legendWidth) / 2);

const sideLayout = (
  width: number,
  labels: readonly string[],
): DonutSideLayout => {
  const legendWidth = Math.min(
    DONUT_SIDE_LEGEND_WIDTH,
    width - DONUT_SIDE_SIZE - DONUT_SIDE_GAP,
  );
  const legend = stackLegendRows(labels, legendWidth);
  const contentHeight = Math.max(DONUT_SIDE_SIZE, legend.height);
  const top = LEGEND_PAD_Y;
  const left = centeredLeft(width, legendWidth);

  return {
    width,
    height: contentHeight + LEGEND_PAD_Y * 2,
    stacked: false,
    donut: ringBox(
      left,
      top + (contentHeight - DONUT_SIDE_SIZE) / 2,
      DONUT_SIDE_SIZE,
    ),
    legend: {
      x: left + DONUT_SIDE_SIZE + DONUT_SIDE_GAP,
      width: legendWidth,
      rows: shiftRows(legend.rows, top + (contentHeight - legend.height) / 2),
    },
  };
};

const stackedLayout = (
  width: number,
  labels: readonly string[],
): DonutSideLayout => {
  const size = Math.min(DONUT_STACKED_SIZE, width);
  const legend = stackLegendRows(labels, width);
  const legendTop = size + STACKED_GAP;

  return {
    width,
    height: legendTop + legend.height,
    stacked: true,
    donut: ringBox((width - size) / 2, 0, size),
    legend: { x: 0, width, rows: shiftRows(legend.rows, legendTop) },
  };
};

/**
 * Geometria do layout "lateral" da rosca para a largura medida: lado a lado
 * quando cabe (`width >= DONUT_SIDE_MIN_WIDTH`), senão empilhado. O `scale` e o
 * `inset` levam o anel da geometria 280 de `buildDonutGeometry` ao box inteiro. Cada linha
 * da legenda já vem quebrada em até 2 linhas para não cortar o nome.
 *
 * @example buildDonutSideLayout({ width: 596, labels: ["Escolas"] }).legend.x // 273
 */
export const buildDonutSideLayout = ({
  width,
  labels,
}: {
  width: number;
  labels: readonly string[];
}): DonutSideLayout =>
  width >= DONUT_SIDE_MIN_WIDTH
    ? sideLayout(width, labels)
    : stackedLayout(width, labels);

// Legenda em tabela (`legend="table"`): rótulo à esquerda e percentual
// alinhado à direita, numa coluna de 300 px ao lado da rosca (ou embaixo,
// quando estreito). Rótulos longos quebram em linhas de até 34 caracteres
// (~230 px a 12 px), como a legenda do Figma do destino do lixo.
export const DONUT_TABLE_WIDTH = 300;
const TABLE_GAP = 24;
const TABLE_LINE = 15;
const TABLE_ROW_GAP = 8;
const TABLE_MAX_CHARS = 34;

// Linha de base do primeiro texto da linha da tabela, a partir do topo dela.
const TABLE_BASELINE = 11;

/**
 * Quebra um rótulo em linhas de até `maxChars` caracteres, sem partir
 * palavras (uma palavra maior que o limite fica sozinha na linha).
 *
 * @example wrapLegendLabel("Coletado no domicílio por serviço de limpeza", 34) // ["Coletado no domicílio por serviço", "de limpeza"]
 */
export const wrapLegendLabel = (text: string, maxChars: number): string[] =>
  text.split(" ").reduce<string[]>((lines, word) => {
    const last = lines[lines.length - 1];

    if (last !== undefined && `${last} ${word}`.length <= maxChars) {
      lines[lines.length - 1] = `${last} ${word}`;

      return lines;
    }

    return [...lines, word];
  }, []);

export type DonutTableRow = { y: number; lines: string[] };

export type DonutTableLayout = {
  width: number;
  height: number;
  donutX: number;
  legendX: number;
  rows: DonutTableRow[];
};

const tableRows = (labels: readonly string[], top: number) => {
  let y = top;

  return labels.map((label) => {
    const lines = wrapLegendLabel(label, TABLE_MAX_CHARS);
    const row = { y: y + TABLE_BASELINE, lines };

    y += lines.length * TABLE_LINE + TABLE_ROW_GAP;

    return row;
  });
};

const tableHeight = (labels: readonly string[]) =>
  tableRows(labels, 0).reduce(
    (sum, row) => sum + row.lines.length * TABLE_LINE + TABLE_ROW_GAP,
    0,
  ) - TABLE_ROW_GAP;

/**
 * Onde vão a rosca e a legenda em tabela no viewBox: lado a lado (`side`),
 * com a legenda centrada na altura da rosca, ou a legenda embaixo, com a
 * rosca centrada na largura da tabela.
 *
 * @example buildDonutTableLayout(["Coletado", "Outro destino"], true).width // 604
 */
export const buildDonutTableLayout = (
  labels: readonly string[],
  side: boolean,
): DonutTableLayout => {
  const legendHeight = tableHeight(labels);

  if (side) {
    const top = Math.max(0, (DONUT_SIZE - legendHeight) / 2);

    return {
      width: DONUT_SIZE + TABLE_GAP + DONUT_TABLE_WIDTH,
      height: Math.max(DONUT_SIZE, legendHeight),
      donutX: 0,
      legendX: DONUT_SIZE + TABLE_GAP,
      rows: tableRows(labels, top),
    };
  }
  const top = DONUT_SIZE + 16;

  return {
    width: DONUT_TABLE_WIDTH,
    height: top + legendHeight + 4,
    donutX: (DONUT_TABLE_WIDTH - DONUT_SIZE) / 2,
    legendX: 0,
    rows: tableRows(labels, top),
  };
};
