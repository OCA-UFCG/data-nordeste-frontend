// Meia-lua do medidor no viewBox 260 × 150 do protótipo (`anGaugeBody`):
// centro em (130, 130), raio 100, de 180° (esquerda) a 0° (direita).
export const GAUGE_VIEWBOX = { width: 260, height: 150 } as const;
export const GAUGE_CENTER = { x: 130, y: 130 } as const;
export const GAUGE_RADIUS = 100;

// O arco inteiro, da esquerda para a direita, por cima.
export const GAUGE_TRACK_PATH = `M${GAUGE_CENTER.x - GAUGE_RADIUS} ${GAUGE_CENTER.y}A${GAUGE_RADIUS} ${GAUGE_RADIUS} 0 0 1 ${GAUGE_CENTER.x + GAUGE_RADIUS} ${GAUGE_CENTER.y}`;

const HALF_CIRCLE = Math.PI * GAUGE_RADIUS;

/**
 * `stroke-dasharray` que pinta a fração `value / max` do arco, a partir da
 * esquerda. Fora de 0..max, o valor é limitado às pontas.
 *
 * @example gaugeDashArray(85.8, 100) // "269.5 314.2"
 */
export const gaugeDashArray = (value: number, max: number): string => {
  const share = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;

  return `${(HALF_CIRCLE * share).toFixed(1)} ${HALF_CIRCLE.toFixed(1)}`;
};
