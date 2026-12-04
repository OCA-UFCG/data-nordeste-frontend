import type {
  BalancaAno,
  BalancaMes,
  BalancaValores,
} from "@/features/panels/balanca/balancaPanel";
import {
  type ExportacaoPeriodos,
  MESES,
} from "@/features/panels/exportacao/exportacaoFilters";

// Anos seguidos viram "2020 a 2026"; os soltos ficam como estão.
const trechos = (anos: readonly number[]): string[] =>
  anos
    .reduce<number[][]>((grupos, ano) => {
      const ultimo = grupos[grupos.length - 1];

      if (ultimo && ano === ultimo[ultimo.length - 1] + 1) ultimo.push(ano);
      else grupos.push([ano]);

      return grupos;
    }, [])
    .map((grupo) =>
      grupo.length === 1 ? String(grupo[0]) : `${grupo[0]} a ${grupo.at(-1)}`,
    );

/**
 * Último mês com dado de um ano que ainda não fechou; null quando o ano tem
 * os doze meses (ou o banco não disse quais tem).
 *
 * @example mesParcial({ anos: [2026], meses: { 2026: [1, 8] } }, 2026) // 8
 */
export const mesParcial = (
  periodos: ExportacaoPeriodos,
  ano: number,
): number | null => {
  const meses = periodos.meses[ano] ?? [];

  return meses.length && meses.length < 12 ? meses[meses.length - 1] : null;
};

/**
 * Anos da série anual, como no protótipo: "2010 e 2020 a 2026 (2026 até
 * agosto)". O ano incompleto diz até que mês vai.
 *
 * @example describeAnosDaSerie([2010, 2020, 2021], { anos: [2021, 2020, 2010], meses: { 2021: [1, 8] } }) // "2010 e 2020 a 2021 (2021 até agosto)"
 */
export const describeAnosDaSerie = (
  anos: readonly number[],
  periodos: ExportacaoPeriodos,
): string => {
  const partes = trechos(anos);
  const lista =
    partes.length > 1
      ? `${partes.slice(0, -1).join(", ")} e ${partes[partes.length - 1]}`
      : partes[0] ?? "";
  const ultimo = anos[anos.length - 1];
  const mes = ultimo === undefined ? null : mesParcial(periodos, ultimo);

  return mes ? `${lista} (${ultimo} até ${MESES[mes - 1]})` : lista;
};

// Um ponto das séries: os valores e os nomes do eixo (largo e estreito) e do
// tooltip.
export type BalancaPonto = BalancaValores & {
  label: string;
  shortLabel: string;
  title: string;
};

const mesCurto = (mes: number) => {
  const nome = MESES[mes - 1];

  return nome.charAt(0).toUpperCase() + nome.slice(1, 3);
};

/**
 * Pontos da série mensal: "Jan" no eixo e "janeiro de 2026" no tooltip.
 *
 * @example pontosMensais([{ mes: 8, exportacao: 3, importacao: 2 }], 2026)[0].title // "agosto de 2026"
 */
export const pontosMensais = (
  serie: readonly BalancaMes[],
  ano: number,
): BalancaPonto[] =>
  serie.map(({ mes, exportacao, importacao }) => ({
    exportacao,
    importacao,
    label: mesCurto(mes),
    shortLabel: mesCurto(mes),
    title: `${MESES[mes - 1]} de ${ano}`,
  }));

/**
 * Pontos da série anual: "2026" no eixo largo, "’26" no estreito e, no
 * tooltip do ano incompleto, até que mês vai.
 *
 * @example pontosAnuais([{ ano: 2026, exportacao: 3, importacao: 2 }], periodos)[0].title // "2026 (até agosto)"
 */
export const pontosAnuais = (
  serie: readonly BalancaAno[],
  periodos: ExportacaoPeriodos,
): BalancaPonto[] =>
  serie.map(({ ano, exportacao, importacao }) => {
    const mes = mesParcial(periodos, ano);

    return {
      exportacao,
      importacao,
      label: String(ano),
      shortLabel: `’${String(ano).slice(2)}`,
      title: mes ? `${ano} (até ${MESES[mes - 1]})` : String(ano),
    };
  });
