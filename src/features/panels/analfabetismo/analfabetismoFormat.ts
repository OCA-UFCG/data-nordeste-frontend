import {
  formatNumber,
  formatNumberCompact,
  formatPercent,
} from "@/features/panels/format";

/**
 * Taxa de analfabetismo com uma casa, como nos cards do protótipo.
 *
 * @example formatTaxa(14.2067) // "14,2%"
 */
export const formatTaxa = (taxa: number): string => formatPercent(taxa, 1);

/**
 * Pessoas por extenso, para frases: milhões e mil com uma casa; abaixo de mil,
 * o número inteiro.
 *
 * @example formatPessoasExtenso(6_123_753) // "6,1 milhões"
 * @example formatPessoasExtenso(778) // "778"
 */
export const formatPessoasExtenso = (value: number): string => {
  if (value >= 2e6) return `${formatNumber(value / 1e6, 1)} milhões`;
  if (value >= 1e6) return `${formatNumber(value / 1e6, 1)} milhão`;
  if (value >= 1e3) return `${formatNumber(value / 1e3, 1)} mil`;

  return formatNumber(value);
};

/**
 * Rótulo curto de pessoas acima das colunas da série ("6,1 Mi").
 *
 * @example formatPessoasCurto(6_123_753) // "6,1 Mi"
 */
export const formatPessoasCurto = (value: number): string =>
  formatNumberCompact(value, 1);
