import { formatNumber, formatReaisCompact } from "@/features/panels/format";

// INTENTIONAL: duas casas na tela, como no protótipo ("0,77"), a pedido da
// revisão do PR #458; o Atlas publica três. Só a exibição arredonda: a faixa
// (cor da coluna e do mapa) sai do valor bruto, então Educação de Recife
// aparece "0,70" na faixa média (0,698).
export const IDHM_DIGITS = 2;

/**
 * IDHM e seus componentes, com duas casas.
 *
 * @example formatIdhm(0.772) // "0,77"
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
