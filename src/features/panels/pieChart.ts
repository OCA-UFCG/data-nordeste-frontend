// Pizza de 200 px: centro e raio no viewBox "0 0 200 200".
export const PIE_SIZE = 200;
const CENTER = PIE_SIZE / 2;
const RADIUS = PIE_SIZE / 2;
const FULL_TURN = 2 * Math.PI;

export type PieSlice = {
  index: number;
  value: number;

  // Fatia do total, de 0 a 100.
  share: number;

  // Fatia cheia (centro, arco, centro); "full" quando é a única com valor,
  // porque um arco SVG que começa e termina no mesmo ponto não desenha nada;
  // null quando o valor é zero.
  d: string | "full" | null;
};

// Ângulo 0 no topo, crescendo no sentido horário, como a rosca.
const pointAt = (angle: number) =>
  `${(CENTER + RADIUS * Math.sin(angle)).toFixed(2)} ${(CENTER - RADIUS * Math.cos(angle)).toFixed(2)}`;

const wedgePath = (start: number, end: number): string | "full" => {
  if (end - start >= FULL_TURN - 1e-9) return "full";
  const large = end - start > Math.PI ? 1 : 0;

  return `M${CENTER} ${CENTER}L${pointAt(start)}A${RADIUS} ${RADIUS} 0 ${large} 1 ${pointAt(end)}Z`;
};

/**
 * Fatias de uma pizza a partir dos valores, na ordem dada, do topo no
 * sentido horário. Valor negativo conta como zero; com total zero nenhuma é
 * desenhada, mas todas seguem na legenda com 0%.
 *
 * @example buildPieSlices([1, 3])[1].share // 75
 */
export const buildPieSlices = (values: readonly number[]): PieSlice[] => {
  const positives = values.map((value) => Math.max(0, value));
  const total = positives.reduce((sum, value) => sum + value, 0);
  let start = 0;

  return positives.map((value, index) => {
    const part = total > 0 ? value / total : 0;
    const end = start + part * FULL_TURN;
    const slice = {
      index,
      value,
      share: part * 100,
      d: value > 0 ? wedgePath(start, end) : null,
    };

    start = end;

    return slice;
  });
};
