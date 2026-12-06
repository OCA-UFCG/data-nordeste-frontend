import { formatEscala } from "@/features/panels/format";

/**
 * Maior saldo da série em valor absoluto: a referência da escala dos rótulos
 * (um mês negativo pode ser o maior, como dezembro de 2025).
 *
 * @example maiorSaldoAbsoluto([35_255, -63_345]) // 63345
 */
export const maiorSaldoAbsoluto = (saldos: readonly number[]): number =>
  Math.max(0, ...saldos.map((saldo) => Math.abs(saldo)));

/**
 * Nome da escala dos rótulos do saldo mensal, para a nota abaixo do gráfico
 * ("Valores sobre as colunas em milhares."); null abaixo de mil, quando os
 * rótulos levam o número inteiro (um município pequeno).
 *
 * @example escalaDoSaldo([5_734, -63_345, 75_293]) // "milhares"
 */
export const escalaDoSaldo = (
  saldos: readonly number[],
): "milhares" | "milhões" | null => {
  const maior = maiorSaldoAbsoluto(saldos);

  if (maior >= 1e6) return "milhões";
  if (maior >= 1e3) return "milhares";

  return null;
};

/**
 * Rótulo do saldo sobre a coluna no celular: na escala do maior mês, com uma
 * casa. Um saldo pequeno vira zero na escala, e o Intl mantém o sinal
 * ("-0,0" para -20 em milhares); o zero sai sem ele.
 *
 * @example rotuloDoSaldo(-63_345, 63_345) // "-63,3"
 */
export const rotuloDoSaldo = (value: number, maior: number): string =>
  formatEscala(value, maior, 1).replace(/^-(?=0(,0+)?$)/, "");
