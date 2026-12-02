import type { ExportacaoPeriodos } from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoSecaoOpcao } from "@/features/panels/exportacao/exportacaoPanel";
import {
  anoMes,
  EXPORTACAO_PERIODOS_SQL,
  EXPORTACAO_SECOES_SQL,
} from "@/features/panels/exportacao/exportacaoRows";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Primeiro ano da matview e o começo da série contínua. IMPORTANT: a carga só
// traz 2010 e 2020 em diante (conferido no gamma em 02/12/2026); os anos de
// 2011 a 2019 não existem na origem, como no Power BI.
const PRIMEIRO_ANO = 2010;
const SERIE_CONTINUA = 2020;

/**
 * AAAAMM candidatos: 2010 e de 2020 até o ano de `hoje`, todos os meses.
 *
 * @example candidatosAnoMes(new Date("2021-03-01")).length // 36
 */
export const candidatosAnoMes = (hoje: Date): number[] => {
  const anos = [PRIMEIRO_ANO];

  for (let ano = SERIE_CONTINUA; ano <= hoje.getFullYear(); ano += 1)
    anos.push(ano);

  return anos.flatMap((ano) =>
    Array.from({ length: 12 }, (_, index) => anoMes(ano, index + 1)),
  );
};

/**
 * Anos (do mais recente ao mais antigo) e meses com exportação, a partir dos
 * AAAAMM que o banco confirmou.
 *
 * @example periodosDe([202607, 202608, 201001]) // { anos: [2026, 2010], meses: { 2010: [1], 2026: [7, 8] } }
 */
export const periodosDe = (anoMeses: readonly number[]): ExportacaoPeriodos => {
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

/**
 * Anos e meses com exportação no banco. O mês corrente costuma faltar: a
 * SECEX publica com atraso, e a carga do banco não é diária.
 *
 * @example await loadExportacaoPeriodos(queryDataDb, new Date()) // { anos: [2026, 2025, …, 2010], meses: { 2026: [1, …, 8], … } }
 */
export const loadExportacaoPeriodos = async (
  query: SqlQuery,
  hoje: Date,
): Promise<ExportacaoPeriodos> => {
  const rows = await query<{ ano_mes: NumericCell }>(EXPORTACAO_PERIODOS_SQL, [
    candidatosAnoMes(hoje),
  ]);

  return periodosDe(rows.map((row) => toNumber(row.ano_mes)));
};

/**
 * As seções do Sistema Harmonizado para o filtro "Seção".
 *
 * @example await loadExportacaoSecoes(queryDataDb) // [{ codigo: "I", nome: "Animais vivos e produtos do reino animal" }, …]
 */
export const loadExportacaoSecoes = async (
  query: SqlQuery,
): Promise<ExportacaoSecaoOpcao[]> =>
  query<ExportacaoSecaoOpcao>(EXPORTACAO_SECOES_SQL, []);
