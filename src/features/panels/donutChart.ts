// Rosca no viewBox 280 × 280 do protótipo (`terrBody`): centro em (140, 140),
// raio 100 e traço de 48. As fatias começam no topo e seguem em sentido horário.
export const DONUT_SIZE = 280;

// Só o anel, sem a sobra em volta: a rosca do `ruRendaBody` (rua).
export const DONUT_VIEWBOX = "16 16 248 248";
export const DONUT_CENTER = 140;
export const DONUT_RADIUS = 100;
export const DONUT_STROKE = 48;

const CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export type DonutSlice = { label: string; value: number; color: string };

export type DonutArcGeometry = {
  share: number;
  dashArray: string;
  dashOffset: string;

  // Onde vai o percentual: no meio do arco, sobre o traço.
  labelX: number;
  labelY: number;
};

// O texto desce 4 px para ficar centrado na linha do traço.
const labelAt = (start: number, length: number) => {
  const angle = ((start + length / 2) / CIRCUMFERENCE) * 2 * Math.PI;
  const radians = angle - Math.PI / 2;

  return {
    labelX: Number(
      (DONUT_CENTER + DONUT_RADIUS * Math.cos(radians)).toFixed(1),
    ),
    labelY: Number(
      (DONUT_CENTER + 4 + DONUT_RADIUS * Math.sin(radians)).toFixed(1),
    ),
  };
};

/**
 * Arcos da rosca: cada fatia é um círculo com `stroke-dasharray` do tamanho
 * da sua parte e deslocado pelo que veio antes. Sem total, as partes são 0.
 * Os campos extras da fatia (ex.: a cor do texto) seguem no arco.
 *
 * @example buildDonutArcs([{ label: "Em território", value: 1, color: "#AA2C51" }, { label: "Fora", value: 3, color: "#EFB2CC" }])[1].share // 0.75
 */
export const buildDonutArcs = <Slice extends DonutSlice>(
  slices: readonly Slice[],
): (Slice & DonutArcGeometry)[] => {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  let start = 0;

  return slices.map((slice) => {
    const share = total > 0 ? slice.value / total : 0;
    const length = share * CIRCUMFERENCE;
    const arc = {
      ...slice,
      share,
      dashArray: `${length.toFixed(2)} ${(CIRCUMFERENCE - length).toFixed(2)}`,
      dashOffset: (-start).toFixed(2),
      ...labelAt(start, length),
    };

    start += length;

    return arc;
  });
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

// Rosca do `ruRendaBody` (rua, `ProtoDonutLegendChart`): caminhos de arco em
// vez de círculos com dasharray, para cada fatia ganhar foco e rótulo.
export type DonutArc = {
  index: number;
  value: number;

  // Fatia do total, de 0 a 100.
  share: number;

  // Arco no meio do anel, para desenhar com `stroke`; null quando o valor é
  // zero (não há o que desenhar, mas a fatia segue na lista com 0%).
  d: string | null;
};

export type DonutGeometry = { total: number; arcs: DonutArc[] };

const FULL_TURN = 2 * Math.PI;

// Ângulo 0 no topo, crescendo no sentido horário, como no protótipo.
const pointAt = (angle: number): string => {
  const x = DONUT_CENTER + DONUT_RADIUS * Math.sin(angle);
  const y = DONUT_CENTER - DONUT_RADIUS * Math.cos(angle);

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

const sliceArc = (
  value: number,
  index: number,
  total: number,
  start: number,
): DonutArc => {
  const share = (value / total) * 100;
  const end = start + (value / total) * FULL_TURN;

  return {
    index,
    value,
    share,
    d: value > 0 ? donutArcPath(start, end) : null,
  };
};

/**
 * Arcos de uma rosca a partir dos valores das fatias, na ordem dada, a
 * partir do topo e no sentido horário. Total zero (ou valores negativos, que
 * não fazem sentido numa rosca) não desenha nada: quem chama mostra o aviso.
 *
 * @example buildDonutGeometry([4865, 2135, 49266]).arcs[2].share // ~87.56
 */
export const buildDonutGeometry = (
  values: readonly number[],
): DonutGeometry => {
  const total = values.reduce((sum, value) => sum + Math.max(0, value), 0);

  if (total <= 0) return { total: 0, arcs: [] };
  let start = 0;
  const arcs = values.map((value, index) => {
    const arc = sliceArc(Math.max(0, value), index, total, start);

    start += (arc.value / total) * FULL_TURN;

    return arc;
  });

  return { total, arcs };
};
