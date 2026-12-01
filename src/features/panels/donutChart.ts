// Rosca no viewBox 280 × 280 do protótipo (`terrBody`): centro em (140, 140),
// raio 100 e traço de 48. As fatias começam no topo e seguem em sentido horário.
export const DONUT_SIZE = 280;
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
