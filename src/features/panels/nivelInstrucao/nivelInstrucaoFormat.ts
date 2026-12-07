import {
  capitalizeScale,
  formatNumberCompact,
  formatPercent,
} from "@/features/panels/format";

/**
 * Percentual com uma casa, sem o ",0" quando a casa arredonda para zero,
 * como no texto do protótipo ("44,6%", "13%").
 *
 * @example formatPctCurto(13.017) // "13%"
 * @example formatPctCurto(44.629) // "44,6%"
 */
export const formatPctCurto = (value: number): string => {
  const rounded = Math.round(value * 10) / 10;

  return formatPercent(rounded, Number.isInteger(rounded) ? 0 : 1);
};

/**
 * Adultos na escala do maior valor do gráfico, com a unidade do Figma: todas
 * as colunas e barras na mesma unidade ("0,8 Mi" ao lado de "4,5 Mi", não
 * "780,0 Mil"). Abaixo de mil, o número inteiro.
 *
 * @example formatAdultosEscala(779_993, 4_494_747) // "0,8 Mi"
 * @example formatAdultosEscala(869_864, 1_321_145, 2) // "0,87 Mi"
 */
export const formatAdultosEscala = (
  value: number,
  reference: number,
  digits = 1,
): string => capitalizeScale(formatNumberCompact(value, digits, reference));

/**
 * Marca do eixo na escala do maior valor, sem o ",0" das marcas redondas
 * ("0 Mi", "2 Mi", "2,5 Mi"). Marca acima do maior valor (o teto do eixo)
 * pode subir de escala ("1 Mi" num eixo de "800 Mil").
 *
 * @example formatAdultosTick(0, 4_494_747) // "0 Mi"
 */
export const formatAdultosTick = (value: number, reference: number): string =>
  formatAdultosEscala(value, Math.max(value, reference)).replace(
    /,0(?= |$)/,
    "",
  );
