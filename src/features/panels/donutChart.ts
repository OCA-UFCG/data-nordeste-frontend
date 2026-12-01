// Rosca no viewBox do protótipo (`ruRendaBody`): centro em (140, 140), raio
// 100 no meio do anel e anel de 48 px; o viewBox corta a sobra em volta.
export const DONUT_VIEWBOX = "16 16 248 248";
export const DONUT_CENTER = 140;
export const DONUT_RADIUS = 100;
export const DONUT_STROKE = 48;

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
