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
