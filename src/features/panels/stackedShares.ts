/**
 * Parte de cada valor no total, em % (barra de 100%). Sem total, tudo 0.
 * As partes não são arredondadas: a barra soma exatamente 100.
 *
 * @example stackedShares([3, 1]) // [75, 25]
 */
export const stackedShares = (values: readonly number[]): number[] => {
  const total = values.reduce((sum, value) => sum + value, 0);

  return values.map((value) => (total > 0 ? (100 * value) / total : 0));
};
