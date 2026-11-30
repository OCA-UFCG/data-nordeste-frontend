// Valores de `faixa_etaria` e `cor_ou_raca` em edu_analfabetismo.vw_analfabetismo,
// iguais nos três censos (conferido no gamma em 30/11/2026). A ordem é a do
// gráfico; `short` é o rótulo do eixo no celular. As cores são as do protótipo
// (`AN_RACAS`).
export const ANALFABETISMO_FAIXAS = [
  { value: "15 a 19 anos", short: "15–19" },
  { value: "20 a 29 anos", short: "20–29" },
  { value: "30 a 39 anos", short: "30–39" },
  { value: "40 a 49 anos", short: "40–49" },
  { value: "50 a 59 anos", short: "50–59" },
  { value: "60 anos ou mais", short: "60+" },
] as const;

export const ANALFABETISMO_CORES = [
  { value: "Amarela", color: "#E482A9" },
  { value: "Branca", color: "#D65384" },
  { value: "Indígena", color: "#AA2C51" },
  { value: "Parda", color: "#F99C07" },
  { value: "Preta", color: "#B75006" },
] as const;

export type AnalfabetismoFaixa = (typeof ANALFABETISMO_FAIXAS)[number]["value"];
export type AnalfabetismoCor = (typeof ANALFABETISMO_CORES)[number]["value"];

// Uma taxa (%) por cor ou raça, na ordem de ANALFABETISMO_CORES; null quando o
// recorte não tem ninguém do grupo naquela faixa.
export type AnalfabetismoFaixaTaxas = {
  faixa: AnalfabetismoFaixa;
  taxas: (number | null)[];
};

export type AnalfabetismoCorIdadeRow = {
  faixa: string;
  cor: string;
  taxa: number | null;
};

/**
 * Monta a grade faixa × cor do gráfico a partir das linhas do banco. Faixa ou
 * cor fora das constantes é ignorada; combinação sem linha vira null.
 *
 * @example buildCorIdadeGrid([{ faixa: "15 a 19 anos", cor: "Parda", taxa: 2.4 }])[0].taxas // [null, null, null, 2.4, null]
 */
export const buildCorIdadeGrid = (
  rows: readonly AnalfabetismoCorIdadeRow[],
): AnalfabetismoFaixaTaxas[] => {
  const byKey = new Map(rows.map((row) => [`${row.faixa}|${row.cor}`, row]));

  return ANALFABETISMO_FAIXAS.map(({ value: faixa }) => ({
    faixa,
    taxas: ANALFABETISMO_CORES.map(
      ({ value: cor }) => byKey.get(`${faixa}|${cor}`)?.taxa ?? null,
    ),
  }));
};

/**
 * Tira "Municípios com" e "habitantes" do `porte_municipio`, deixando a faixa
 * com inicial maiúscula, como no protótipo.
 *
 * @example shortPorteLabel("Municípios com mais de 500 mil habitantes") // "Mais de 500 mil"
 */
export const shortPorteLabel = (porte: string): string => {
  const faixa = porte
    .replace(/^Municípios com\s+/i, "")
    .replace(/\s+habitantes$/i, "")
    .trim();

  return faixa.charAt(0).toUpperCase() + faixa.slice(1);
};
