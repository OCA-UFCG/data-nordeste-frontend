import { dropFloatNoise } from "@/features/panels/floatNoise";

// IMPORTANT: a convenção de abreviação de todos os painéis (feedback dos
// painéis de 10/12/2026, item 11): "mil" minúsculo, "Mi", "Bi" e "Tri" com
// inicial maiúscula, em gráficos, tabelas, legendas, rótulos e big numbers.
// O Power BI só escreve "Mil"; os painéis nativos não herdam essa limitação.
// Mude aqui, não em cada painel.
const SCALES = [
  { limit: 1e12, suffix: "Tri" },
  { limit: 1e9, suffix: "Bi" },
  { limit: 1e6, suffix: "Mi" },
  { limit: 1e3, suffix: "mil" },
] as const;

// PERF: um formatador por número de casas, criado uma vez. Construir um
// Intl.NumberFormat custa ~50-90 µs, e formatá-lo depois, ~2 µs. Os painéis
// formatam milhares de números a cada resposta do servidor (aridez: ~8 300 por
// clique no mapa, as linhas do tooltip de todos os municípios); com um
// formatador novo por chamada, a thread principal travava ~0,4 s bem durante
// o enquadramento animado do mapa, que parava e depois saltava.
const DECIMAL_FORMATS = new Map<number, Intl.NumberFormat>();

const decimal = (digits: number): Intl.NumberFormat => {
  const cached = DECIMAL_FORMATS.get(digits);

  if (cached) return cached;
  const format = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  DECIMAL_FORMATS.set(digits, format);

  return format;
};

// `reference` fixa a escala: com o máximo da série, todos os rótulos saem na
// mesma unidade ("R$ 0,52 Tri" ... "R$ 1,51 Tri", como no Power BI do PIB).
export const formatNumberCompact = (
  value: number,
  digits = 2,
  reference = value,
): string => {
  const scale = SCALES.find(({ limit }) => Math.abs(reference) >= limit);

  if (!scale) return decimal(0).format(value);

  return `${decimal(digits).format(value / scale.limit)} ${scale.suffix}`;
};

export const formatReaisCompact = (
  value: number,
  digits = 2,
  reference = value,
): string => `R$ ${formatNumberCompact(value, digits, reference)}`;

// Singular de 1 a menos de 2 ("R$ 1,31 bilhão"), plural a partir de 2.
const SCALE_WORDS: Record<string, [string, string]> = {
  Tri: ["trilhão", "trilhões"],
  Bi: ["bilhão", "bilhões"],
  Mi: ["milhão", "milhões"],
  mil: ["mil", "mil"],
};

/**
 * Reais com a escala por extenso, como pedem os textos do "Veja análise"
 * (o "Mi" dos cards não serve em uma frase). Abaixo de mil, o número inteiro.
 *
 * @example formatReaisExtenso(1_530_000) // "R$ 1,53 milhão"
 */
export const formatReaisExtenso = (value: number): string =>
  `R$ ${formatNumberCompact(value, 2).replace(
    /^([\d,.]+) (\w+)$/,
    (_, number: string, scale: string) =>
      `${number} ${SCALE_WORDS[scale][number.startsWith("1,") ? 0 : 1]}`,
  )}`;

/**
 * Número sobre a coluna ou o ponto na escala do maior valor da série, sem a
 * unidade ("2,94" para bilhões): os rótulos cabem no celular, e uma nota
 * abaixo do gráfico diz a escala. Abaixo de mil, o número inteiro.
 *
 * @example formatEscala(2_938_269_285, 3_010_264_161) // "2,94"
 */
export const formatEscala = (
  value: number,
  reference: number,
  digits = 2,
): string => formatNumberCompact(value, digits, reference).replace(/ .*$/, "");

export const formatNumber = (value: number, digits = 0): string =>
  decimal(digits).format(value);

// Contagem de pessoas. Wrapper de um argumento: o ECharts passa o índice como
// segundo, que formatNumber leria como casas decimais.
export const formatPessoas = (value: number): string => formatNumber(value);

export const formatReais = (value: number): string =>
  `R$ ${decimal(2).format(value)}`;

export const formatPercent = (value: number, digits = 1): string =>
  `${decimal(digits).format(value)}%`;

// Eixo: sem casas quando o valor é redondo na escala ("2 Mi"), uma quando não.
export const formatNumberAxis = (value: number): string => {
  const scale = SCALES.find(({ limit }) => Math.abs(value) >= limit);
  const isWhole = !scale || Number.isInteger(value / scale.limit);

  return formatNumberCompact(value, isWhole ? 0 : 1);
};

export const formatReaisAxis = (value: number): string =>
  `R$ ${formatNumberAxis(value)}`;

/**
 * Rótulo compacto com as casas que o passo pede na escala do valor: ticks a
 * cada 200 mil saem "1,6 Mi" e "1,8 Mi", nunca dois "2 Mi" (revisão da PR #400).
 *
 * @example formatNumberForStep(1_800_000, 200_000) // "1,8 Mi"
 */
export const formatNumberForStep = (value: number, step: number): string => {
  const scale = SCALES.find(({ limit }) => Math.abs(value) >= limit);
  const ratio = dropFloatNoise(step / (scale?.limit ?? 1));
  const fraction = String(ratio).split(".")[1] ?? "";

  return formatNumberCompact(value, Math.min(fraction.length, 3));
};
