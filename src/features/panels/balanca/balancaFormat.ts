import {
  formatDolares,
  formatDolaresAxis,
} from "@/features/panels/exportacao/exportacaoFormat";
import { formatEscala } from "@/features/panels/format";

const MENOS = "−";

// O sinal de menos tipográfico vai na frente do "$" ("−$280,00 Mi"), não
// entre o "$" e o número, como sairia do Intl.
const comSinal = (value: number, format: (value: number) => string) =>
  value < 0 ? `${MENOS}${format(-value)}` : format(value);

/**
 * Valor FOB compacto que pode ser negativo (o saldo da balança).
 *
 * @example formatSaldoDolares(-280_000_000) // "−$280,00 Mi"
 */
export const formatSaldoDolares = (value: number): string =>
  comSinal(value, (positivo) => formatDolares(positivo));

/**
 * Tick do eixo em dólares, com sinal.
 *
 * @example formatSaldoDolaresAxis(-200_000_000) // "−$200 Mi"
 */
export const formatSaldoDolaresAxis = (value: number): string =>
  comSinal(value, formatDolaresAxis);

/**
 * Número sobre a coluna, na escala do maior valor em módulo, com sinal (a
 * nota abaixo do gráfico diz a escala).
 *
 * @example formatSaldoEscala(-280_000_000, 3_010_000_000) // "−0,28"
 */
export const formatSaldoEscala = (value: number, reference: number): string =>
  comSinal(value, (positivo) => formatEscala(positivo, reference));
