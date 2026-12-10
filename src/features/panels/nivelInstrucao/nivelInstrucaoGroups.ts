// Valores de `faixa_etaria` e `cor_ou_raca` da niveis_instrucao_geral
// (conferido no gamma em 07/12/2026). A ordem é a do gráfico; `short` é o
// rótulo do eixo do Figma ("60 ou +"). "Sem declaração" (só em 2000 e 2010)
// fica de fora do gráfico, como no protótipo (`NI_RACAS`).
export const NIVEL_FAIXAS = [
  { value: "25 a 29 anos", short: "25 a 29" },
  { value: "30 a 39 anos", short: "30 a 39" },
  { value: "40 a 49 anos", short: "40 a 49" },
  { value: "50 a 59 anos", short: "50 a 59" },
  { value: "60 anos ou mais", short: "60 ou +" },
] as const;

export const NIVEL_RACAS = [
  "Amarela",
  "Branca",
  "Indígena",
  "Parda",
  "Preta",
] as const;

export type NivelFaixa = (typeof NIVEL_FAIXAS)[number]["value"];
export type NivelRaca = (typeof NIVEL_RACAS)[number];

// Uma coluna do gráfico agrupado: para cada cor ou raça (na ordem de
// NIVEL_RACAS), a parte (%) dos adultos daquela cor que está nesta faixa.
// As partes de uma cor somam 100 entre as faixas; null quando a cor não tem
// ninguém do nível no recorte.
export type NivelFaixaShares = {
  faixa: NivelFaixa;
  short: string;
  shares: (number | null)[];
};

export type NivelCorIdadeRow = {
  faixa: string;
  cor: string;
  share: number | null;
};

/**
 * Monta a grade faixa × cor ou raça do gráfico a partir das linhas do banco,
 * como `buildCorIdadeGrid` do analfabetismo. Faixa ou cor fora das constantes
 * (ex.: "Sem declaração") é ignorada; combinação sem linha vira null.
 *
 * @example buildNivelCorIdadeGrid([{ faixa: "25 a 29 anos", cor: "Parda", share: 31.2 }])[0].shares // [null, null, null, 31.2, null]
 */
export const buildNivelCorIdadeGrid = (
  rows: readonly NivelCorIdadeRow[],
): NivelFaixaShares[] => {
  const byKey = new Map(rows.map((row) => [`${row.faixa}|${row.cor}`, row]));

  return NIVEL_FAIXAS.map(({ value: faixa, short }) => ({
    faixa,
    short,
    shares: NIVEL_RACAS.map(
      (cor) => byKey.get(`${faixa}|${cor}`)?.share ?? null,
    ),
  }));
};

/**
 * Se a grade tem alguma parte para desenhar. Recorte sem ninguém do nível
 * (ex.: Roteiro (AL) em 2000, sem adultos com superior completo) vem com
 * todas as partes null, e o gráfico ficaria só com os eixos.
 *
 * @example hasNivelCorIdadeShares(buildNivelCorIdadeGrid([])) // false
 */
export const hasNivelCorIdadeShares = (
  grid: readonly NivelFaixaShares[],
): boolean => grid.some(({ shares }) => shares.some((share) => share !== null));
