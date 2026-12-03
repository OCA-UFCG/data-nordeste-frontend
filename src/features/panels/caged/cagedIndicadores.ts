import type {
  CagedEstado,
  CagedGeral,
  CagedMes,
} from "@/features/panels/caged/cagedPanel";

// Os cinco números da Visão Geral. `participacao` e `variacao` em %, null
// quando a conta não se aplica (divisor zero ou negativo; sem mês anterior).
export type CagedNumeros = {
  admissoes: number;
  desligamentos: number;
  saldo: number;
  participacao: number | null;
  variacao: number | null;
};

export type CagedEstadoPercentual = CagedEstado & { percentual: number };

/**
 * Participação do saldo do mês no acumulado do ano (janeiro até o mês), em %.
 * IMPORTANT: null com acumulado zero ou negativo; a divisão por um total
 * negativo inverteria o sinal (decisão de 03/12/2026).
 *
 * @example participacaoNoAno(serie2026, 8) // 28.009… (59.356 ÷ 211.915)
 */
export const participacaoNoAno = (
  serie: readonly CagedMes[],
  mes: number,
): number | null => {
  const doMes = serie.find((item) => item.mes === mes);
  const acumulado = serie
    .filter((item) => item.mes <= mes)
    .reduce((total, item) => total + item.saldo, 0);

  if (!doMes || acumulado <= 0) return null;

  return (doMes.saldo / acumulado) * 100;
};

/**
 * Variação do saldo em relação ao mês anterior, em %, sobre o valor absoluto
 * do anterior (um anterior negativo não inverte o sinal); null sem anterior
 * ou com ele zerado.
 *
 * @example variacaoMensal(59356, 19080) // 211.09…
 */
export const variacaoMensal = (
  atual: number,
  anterior: number | null,
): number | null => {
  if (anterior === null || anterior === 0) return null;

  return ((atual - anterior) / Math.abs(anterior)) * 100;
};

/**
 * Saldo do mês anterior: o da série ou, em janeiro, dezembro do ano anterior.
 *
 * @example saldoAnterior(geral, 1) // geral.dezembroAnterior
 */
export const saldoAnterior = (
  geral: CagedGeral,
  mes: number,
): number | null => {
  if (mes === 1) return geral.dezembroAnterior;

  return geral.serie.find((item) => item.mes === mes - 1)?.saldo ?? null;
};

/**
 * Participação de cada UF no saldo da área inteira, em %. IMPORTANT: null
 * quando o saldo da área é zero ou negativo (dezembro de 2025, com as nove
 * UFs negativas): uma UF que perdeu vagas apareceria com % positiva.
 *
 * @example percentuaisDosEstados([{ sigla: "PE", nome: "Pernambuco", saldo: 13428 }], 59356)?.[0].percentual // 22.62…
 */
export const percentuaisDosEstados = (
  estados: readonly CagedEstado[],
  saldoArea: number,
): CagedEstadoPercentual[] | null => {
  if (saldoArea <= 0) return null;

  return estados.map((estado) => ({
    ...estado,
    percentual: (estado.saldo / saldoArea) * 100,
  }));
};

/**
 * Os cinco números do mês, da série mensal (sem consulta própria). null
 * quando o mês não está na série ou o recorte não teve movimentação: a página
 * mostra o aviso com atalho para o padrão, não cards zerados.
 *
 * @example cagedNumeros(geral, 8) // { admissoes: 352116, desligamentos: 292760, saldo: 59356, participacao: 28.01…, variacao: 211.09… }
 */
export const cagedNumeros = (
  geral: CagedGeral,
  mes: number,
): CagedNumeros | null => {
  const doMes = geral.serie.find((item) => item.mes === mes);
  if (!doMes || (doMes.admissoes === 0 && doMes.desligamentos === 0))
    return null;

  return {
    admissoes: doMes.admissoes,
    desligamentos: doMes.desligamentos,
    saldo: doMes.saldo,
    participacao: participacaoNoAno(geral.serie, mes),
    variacao: variacaoMensal(doMes.saldo, saldoAnterior(geral, mes)),
  };
};
