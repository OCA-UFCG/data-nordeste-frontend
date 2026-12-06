import type { YearRange } from "@/features/panels/territorialFilters";

// Meses com dado em cada ano, do banco. `anos` vai do mais recente ao mais
// antigo, como `listYears`. Painéis mensais (Exportação, CAGED) usam o mesmo
// formato.
export type PeriodosMensais = {
  anos: number[];
  meses: Record<number, number[]>;
};

export const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Faixa de anos dos filtros territoriais a partir dos períodos do banco.
 *
 * @example periodosYearRange({ anos: [2026, 2010], meses: {} }) // { first: 2010, last: 2026, available: [2026, 2010] }
 */
export const periodosYearRange = ({ anos }: PeriodosMensais): YearRange => ({
  first: anos[anos.length - 1],
  last: anos[0],
  available: anos,
});

/**
 * Meses com dado no ano; sem a lista do banco, os doze.
 *
 * @example mesesDoAno({ anos: [2026], meses: { 2026: [1, 2] } }, 2026) // [1, 2]
 */
export const mesesDoAno = (periodos: PeriodosMensais, ano: number): number[] =>
  periodos.meses[ano]?.length
    ? periodos.meses[ano]
    : MESES.map((_, index) => index + 1);

/**
 * O mês pedido, se o ano o tem; senão, o último mês com dado (o Power BI abre
 * no mês mais recente).
 *
 * @example pickMes({ anos: [2026], meses: { 2026: [1, 8] } }, 2026, 12) // 8
 */
export const pickMes = (
  periodos: PeriodosMensais,
  ano: number,
  mes: number,
): number => {
  const meses = mesesDoAno(periodos, ano);

  return meses.includes(mes) ? mes : meses[meses.length - 1];
};

/**
 * Nome do mês com o ano, como nos subtítulos do Figma.
 *
 * @example describeMesAno(10, 2026) // "outubro de 2026"
 */
export const describeMesAno = (mes: number, ano: number): string =>
  `${MESES[mes - 1]} de ${ano}`;

/**
 * Nome do mês com inicial maiúscula, como nas opções do filtro.
 *
 * @example mesLabel(8) // "Agosto"
 */
export const mesLabel = (mes: number): string => capitalize(MESES[mes - 1]);

/**
 * Três letras do mês, para as categorias dos gráficos mensais.
 *
 * @example mesCurto(8) // "Ago"
 */
export const mesCurto = (mes: number): string => mesLabel(mes).slice(0, 3);

/**
 * Do primeiro ao último mês com dado de uma série mensal.
 *
 * @example describeMeses([1, 8], 2026) // "janeiro a agosto de 2026"
 */
export const describeMeses = (
  meses: readonly number[],
  ano: number,
): string => {
  if (!meses.length) return String(ano);
  const primeiro = MESES[meses[0] - 1];
  const ultimo = MESES[meses[meses.length - 1] - 1];

  return meses.length === 1
    ? `${primeiro} de ${ano}`
    : `${primeiro} a ${ultimo} de ${ano}`;
};

/**
 * AAAAMM de um ano e mês.
 *
 * @example anoMes(2026, 8) // 202608
 */
export const anoMes = (ano: number, mes: number): number => ano * 100 + mes;

/**
 * Anos (do mais recente ao mais antigo) e meses com dado, a partir dos AAAAMM
 * que o banco confirmou.
 *
 * @example periodosDe([202607, 202608, 201001]) // { anos: [2026, 2010], meses: { 2010: [1], 2026: [7, 8] } }
 */
export const periodosDe = (anoMeses: readonly number[]): PeriodosMensais => {
  const meses: Record<number, number[]> = {};

  for (const valor of [...anoMeses].sort((a, b) => a - b)) {
    const ano = Math.floor(valor / 100);

    (meses[ano] ??= []).push(valor % 100);
  }
  const anos = Object.keys(meses)
    .map(Number)
    .sort((a, b) => b - a);

  return { anos, meses };
};
