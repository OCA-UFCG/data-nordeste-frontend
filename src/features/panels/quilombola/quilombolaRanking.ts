import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";

// Quantos municípios cada ranking mostra, como no protótipo (`MUNPOP` e
// `MUNPCT`): o de população cabe no card; o de percentual rola.
export const QUILOMBOLA_RANKING_SIZE = { populacao: 14, percentual: 30 };

/**
 * Municípios com mais pessoas quilombolas, do maior para o menor. A entrada
 * já vem nessa ordem do banco; o corte fica aqui.
 *
 * @example topByPopulacao(panel.ranking)[0].nome // "Senhor do Bonfim (BA)"
 */
export const topByPopulacao = (
  ranking: readonly QuilombolaMunicipio[],
  size = QUILOMBOLA_RANKING_SIZE.populacao,
): QuilombolaMunicipio[] => ranking.slice(0, size);

/**
 * Municípios em que as pessoas quilombolas têm a maior participação na
 * população; no empate, o de mais pessoas quilombolas primeiro.
 *
 * @example topByPercentual(panel.ranking)[0].percentual // 84.52
 */
export const topByPercentual = (
  ranking: readonly QuilombolaMunicipio[],
  size = QUILOMBOLA_RANKING_SIZE.percentual,
): QuilombolaMunicipio[] =>
  [...ranking]
    .sort((a, b) => b.percentual - a.percentual || b.populacao - a.populacao)
    .slice(0, size);
