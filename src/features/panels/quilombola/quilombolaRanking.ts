import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";

/** Todos os municípios da área ou das UFs, inclusive os sem registro.
 * @example topByPopulacao(panel.mapa, ["MA"])
 */
export const topByPopulacao = (
  mapa: readonly QuilombolaMunicipio[],
  ufs: readonly string[] = [],
): QuilombolaMunicipio[] =>
  mapa
    .filter((row) => !ufs.length || ufs.includes(row.uf))
    .sort((a, b) => b.populacao - a.populacao);

/**
 * Municípios em que as pessoas quilombolas têm a maior participação na
 * população; no empate, o de mais pessoas quilombolas primeiro.
 *
 * @example topByPercentual(panel.ranking)[0].percentual // 84.52
 */
export const topByPercentual = (
  ranking: readonly QuilombolaMunicipio[],
  size = ranking.length,
): QuilombolaMunicipio[] =>
  [...ranking]
    .sort((a, b) => b.percentual - a.percentual || b.populacao - a.populacao)
    .slice(0, size);
