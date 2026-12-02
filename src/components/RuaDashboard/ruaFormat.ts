import { formatNumberCompact } from "@/features/panels/format";

/**
 * Pessoas no formato curto do protótipo, com duas casas ("57,84 mil",
 * "11,97 mil"); abaixo de mil, o número inteiro. Usado no número de destaque
 * e no top 5.
 *
 * @example formatRuaPessoasCompact(57836) // "57,84 mil"
 */
export const formatRuaPessoasCompact = (value: number): string =>
  formatNumberCompact(value, 2);

/**
 * Rótulo acima das colunas, sem casas, como no protótipo ("27 mil").
 *
 * @example formatRuaColumnLabel(26928) // "27 mil"
 */
export const formatRuaColumnLabel = (value: number): string =>
  formatNumberCompact(value, 0);

// Teto mínimo do eixo dos gráficos de série: são contagens de pessoas e
// famílias, e o eixo tem 4 intervalos; com teto 4 o passo nunca fica abaixo
// de 1. Sem ele, um município com 1 idoso (Passira-PE) ganhava eixo de 0,25
// em 0,25 e rótulos repetidos ("0, 0, 1, 1, 1").
export const RUA_COUNT_MIN_MAX = 4;
