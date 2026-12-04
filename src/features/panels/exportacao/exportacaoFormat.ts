import {
  capitalizeScale,
  formatNumber,
  formatNumberAxis,
  formatNumberCompact,
} from "@/features/panels/format";

/**
 * Valor FOB compacto com "$" e a escala com inicial maiúscula, como no Figma
 * e no Power BI. `reference` fixa a escala (o maior valor da série).
 *
 * @example formatDolares(2_826_480_653) // "$2,83 Bi"
 */
export const formatDolares = (value: number, reference = value): string =>
  `$${capitalizeScale(formatNumberCompact(value, 2, reference))}`;

/**
 * Valor FOB por extenso, em dólares inteiros, como no exemplo do modelo do
 * "Veja análise".
 *
 * @example formatUsdExtenso(33_224_293.4) // "US$ 33.224.293"
 */
export const formatUsdExtenso = (value: number): string =>
  `US$ ${formatNumber(Math.round(value))}`;

/**
 * Peso líquido compacto, sem unidade (o título do card diz "Kg").
 *
 * @example formatQuilos(3_850_275_751) // "3,85 Bi"
 */
export const formatQuilos = (value: number): string =>
  capitalizeScale(formatNumberCompact(value, 2));

/**
 * Valor médio em US$/kg: abaixo de mil, com duas casas ("875,40"); acima,
 * compacto ("117,55 Mil"), como no Figma.
 *
 * @example formatValorMedio(117_551.24) // "117,55 Mil"
 */
export const formatValorMedio = (value: number): string =>
  value < 1000
    ? formatNumber(value, 2)
    : capitalizeScale(formatNumberCompact(value, 2));

/**
 * Tick do eixo em dólares: sem casas quando redondo na escala ("$2 Bi").
 *
 * @example formatDolaresAxis(1_500_000_000) // "$1,5 Bi"
 */
export const formatDolaresAxis = (value: number): string =>
  `$${capitalizeScale(formatNumberAxis(value))}`;

/**
 * Número sobre o ponto da série mensal, em bilhões com duas casas ("2,94"),
 * na escala do maior mês: a nota abaixo do gráfico diz a unidade.
 *
 * @example formatEscala(2_938_269_285, 3_010_264_161) // "2,94"
 */
export const formatEscala = (value: number, reference: number): string =>
  formatNumberCompact(value, 2, reference).replace(/ .*$/, "");

/**
 * Nome da escala do maior valor ("bilhões"), para a nota da série mensal.
 *
 * @example escalaDe(2_938_269_285) // "bilhões"
 */
export const escalaDe = (reference: number): string => {
  if (reference >= 1e9) return "bilhões";
  if (reference >= 1e6) return "milhões";
  if (reference >= 1e3) return "mil";

  return "";
};
