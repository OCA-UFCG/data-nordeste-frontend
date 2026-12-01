import { formatNumber, formatNumberCompact } from "@/features/panels/format";

/**
 * Taxa por mil nascidos vivos com duas casas, como no Figma ("13,11").
 *
 * @example formatTaxaMortalidade(13.113) // "13,11"
 */
export const formatTaxaMortalidade = (taxa: number): string =>
  formatNumber(taxa, 2);

// Três dígitos inteiros já bastam ("679 mil"); abaixo disso, uma casa
// ("8,9 mil", "0,4 mil"), como nos números e no card de estados do Figma.
const COMPACT_WHOLE_FROM = 100_000;

/**
 * Contagem curta de nascidos ou óbitos: "679 mil", "8,9 mil", "2,3 mil".
 * `reference` fixa a escala de um gráfico inteiro: com o maior estado (2.335),
 * Sergipe sai "0,4 mil" e não "442", como no Figma.
 *
 * @example formatContagemCompacta(442, 2335) // "0,4 mil"
 */
export const formatContagemCompacta = (
  value: number,
  reference = value,
): string =>
  formatNumberCompact(
    value,
    Math.abs(value) >= COMPACT_WHOLE_FROM ? 0 : 1,
    reference,
  );
