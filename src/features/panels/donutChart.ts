// Roscas do protótipo (`terrBody` da quilombola e `ruRendaBody` da rua), com a
// mesma geometria: centro em (140, 140), raio 100 no meio do anel e anel de
// 48 px. As fatias começam no topo e seguem em sentido horário.
export const DONUT_SIZE = 280;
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
