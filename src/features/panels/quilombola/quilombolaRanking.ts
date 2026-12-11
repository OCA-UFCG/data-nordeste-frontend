import type { QuilombolaMunicipio } from "@/features/panels/quilombola/quilombolaPanel";

// Quantos municípios o ranking de percentual mostra, como no protótipo
// (`MUNPCT`), com rolagem. O "Ranking municipal" mostra todos.
export const QUILOMBOLA_PERCENTUAL_SIZE = 30;

// Uma linha do "Ranking municipal": o formato da `ProtoMunicipiosRankList`.
export type QuilombolaRankingItem = {
  code: string;
  label: string;
  value: number;
};

/**
 * "Ranking municipal": todos os municípios com pessoas quilombolas da Área e
 * do Estado, do maior para o menor. A entrada já vem nessa ordem do banco e
 * sem o filtro de Município (feedback dos painéis, 10/12/2026).
 *
 * @example quilombolaRankingMunicipal(panel.ranking)[0] // { code: "2930105", label: "Senhor do Bonfim (BA)", value: 15999 }
 */
export const quilombolaRankingMunicipal = (
  ranking: readonly QuilombolaMunicipio[],
): QuilombolaRankingItem[] =>
  ranking.map((item) => ({
    code: item.cdMun,
    label: item.nome,
    value: item.populacao,
  }));

/**
 * Municípios em que as pessoas quilombolas têm a maior participação na
 * população; no empate, o de mais pessoas quilombolas primeiro. Com `mun`,
 * só os escolhidos: este ranking segue o Município do filtro, que a consulta
 * do `ranking` não aplica.
 *
 * @example topByPercentual(panel.ranking, panel.filters.mun)[0].percentual // 84.52
 */
export const topByPercentual = (
  ranking: readonly QuilombolaMunicipio[],
  mun?: readonly string[],
  size = QUILOMBOLA_PERCENTUAL_SIZE,
): QuilombolaMunicipio[] =>
  ranking
    .filter((item) => !mun?.length || mun.includes(item.cdMun))
    .sort((a, b) => b.percentual - a.percentual || b.populacao - a.populacao)
    .slice(0, size);
