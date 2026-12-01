import { formatNumber } from "@/features/panels/format";

// `unidade` é a palavra que o card põe no título e no subtítulo do celular;
// `null` quando o valor já sai na unidade e não há o que dizer.
export type CisternasUnidade = "milhões" | "milhares" | null;

type Escala = {
  divisor: number;
  unidade: CisternasUnidade;
  digits: number;
};

const ESCALA_MILHOES: Escala = {
  divisor: 1_000_000,
  unidade: "milhões",
  digits: 2,
};

const ESCALA_MILHARES: Escala = {
  divisor: 1_000,
  unidade: "milhares",
  digits: 1,
};

const ESCALA_UNIDADES: Escala = { divisor: 1, unidade: null, digits: 0 };

// WHY: a unidade segue o dado, não o painel: filtrado a um município, os
// valores caem para milhares ou unidades e "milhões" mentiria.
const pickEscala = (maxValue: number): Escala => {
  if (maxValue >= 1_000_000) return ESCALA_MILHOES;
  if (maxValue >= 1_000) return ESCALA_MILHARES;

  return ESCALA_UNIDADES;
};

export type CisternasEscala = {
  divisor: number;
  unidade: CisternasUnidade;

  // Nota abaixo do gráfico no celular ("Valores sobre as colunas em milhões de
  // cisternas."); `null` quando o valor já sai na unidade e não há o que dizer.
  nota: string | null;
  formatLabel: (value: number) => string;
};

/**
 * Escala de exibição do gráfico de cisternas, escolhida pelo maior total da
 * série. `formatLabel` é o rótulo curto das colunas ("1,16"); a `nota` explica
 * a unidade fora do SVG.
 *
 * @example cisternasEscala(1_278_849).formatLabel(1_160_120) // "1,16"
 */
export const cisternasEscala = (maxValue: number): CisternasEscala => {
  const { divisor, unidade, digits } = pickEscala(maxValue);

  return {
    divisor,
    unidade,
    nota: unidade
      ? `Valores sobre as colunas em ${unidade} de cisternas.`
      : null,
    formatLabel: (value) => formatNumber(value / divisor, digits),
  };
};
