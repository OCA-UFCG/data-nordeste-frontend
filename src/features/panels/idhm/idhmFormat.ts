import { formatNumber, formatReaisCompact } from "@/features/panels/format";

// INTENTIONAL: três casas, como o Atlas publica. O protótipo arredonda para
// duas ("0,77"), mas aí Recife teria Educação "0,70" (faixa alta) com o
// valor real 0,698 (faixa média).
export const IDHM_DIGITS = 3;

/**
 * IDHM e seus componentes, com as três casas do Atlas.
 *
 * @example formatIdhm(0.772) // "0,772"
 */
export const formatIdhm = (value: number): string =>
  formatNumber(value, IDHM_DIGITS);

/**
 * Índice de Gini: a fonte traz duas casas em todas as linhas.
 *
 * @example formatGini(0.68) // "0,68"
 */
export const formatGini = (value: number): string => formatNumber(value, 2);

/**
 * Renda per capita compacta, como no protótipo.
 *
 * @example formatRendaPerCapita(1144.26) // "R$ 1,14 mil"
 */
export const formatRendaPerCapita = (value: number): string =>
  formatReaisCompact(value);

const TICK_FORMAT = new Intl.NumberFormat("pt-BR", {
  maximumFractionDigits: 2,
});

/**
 * Marca do eixo do IDHM, de 0 a 1: as casas que o passo pede ("0,25", "0,5").
 *
 * @example formatIdhmTick(0.25) // "0,25"
 */
export const formatIdhmTick = (value: number): string =>
  TICK_FORMAT.format(value);
