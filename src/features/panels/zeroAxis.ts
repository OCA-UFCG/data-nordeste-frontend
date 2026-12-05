import { dropFloatNoise } from "@/features/panels/floatNoise";

export type ZeroAxis = { max: number; step: number; ticks: number[] };

// Multiplicadores "redondos" do passo, os mesmos do protótipo.
const STEP_FACTORS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

const INTERVALS = 4;

/**
 * Eixo que começa em zero e cobre `highest` em quatro intervalos de passo
 * redondo (`nice` do protótipo do PIB). Sem valor positivo, devolve 0 a 4.
 *
 * @example buildZeroAxis(1513) // { max: 1600, step: 400, ticks: [0, 400, 800, 1200, 1600] }
 */
export const buildZeroAxis = (highest: number): ZeroAxis => {
  const step = highest > 0 ? roundStep(highest / INTERVALS) : 1;

  return {
    step,
    max: dropFloatNoise(step * INTERVALS),
    ticks: Array.from({ length: INTERVALS + 1 }, (_, index) =>
      dropFloatNoise(step * index),
    ),
  };
};

export type SignedAxis = ZeroAxis & { min: number };

// Passos inteiros que cobrem `value` (ceil sem o ruído de ponto flutuante).
const stepsToCover = (value: number, step: number): number =>
  Math.ceil(dropFloatNoise(value / step));

/**
 * Eixo que passa pelo zero e cobre do menor ao maior valor em passos
 * redondos: o saldo de empregos tem meses negativos. Sem negativo, é o eixo
 * de `buildZeroAxis` (os painéis só com positivos não mudam). Com negativo, o
 * passo divide a amplitude em quatro e cada lado arredonda para um passo
 * inteiro (podem sair cinco intervalos); acima do zero fica pelo menos um.
 *
 * @example buildSignedAxis(-63345, 59356).ticks // [-80000, -40000, 0, 40000, 80000]
 */
export const buildSignedAxis = (
  lowest: number,
  highest: number,
): SignedAxis => {
  if (lowest >= 0) return { ...buildZeroAxis(highest), min: 0 };
  const step = roundStep((Math.max(0, highest) - lowest) / INTERVALS);
  const below = stepsToCover(-lowest, step);
  const above = Math.max(1, stepsToCover(highest, step));

  return {
    step,
    min: dropFloatNoise(-below * step),
    max: dropFloatNoise(above * step),
    ticks: Array.from({ length: below + above + 1 }, (_, index) =>
      dropFloatNoise((index - below) * step),
    ),
  };
};

// O 0,9999 aceita o passo quando o valor cai exatamente em cima dele.
const roundStep = (raw: number): number => {
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const factor =
    STEP_FACTORS.find((item) => item * magnitude >= raw * 0.9999) ?? 10;

  return dropFloatNoise(factor * magnitude);
};
