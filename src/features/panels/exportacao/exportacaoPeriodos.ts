import type { ExportacaoSecaoOpcao } from "@/features/panels/exportacao/exportacaoPanel";
import {
  type ComexOperacao,
  comexPeriodosSql,
  EXPORTACAO_SECOES_SQL,
} from "@/features/panels/exportacao/exportacaoRows";
import {
  anoMes,
  type PeriodosMensais,
  periodosDe,
} from "@/features/panels/periodoMensal";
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
 * Anos e meses com a operação no banco. O mês corrente costuma faltar: a
 * SECEX publica com atraso, e a carga do banco não é diária.
 *
 * @example await loadComexPeriodos(queryDataDb, new Date(), "Importação") // { anos: [2026, 2025, …, 2010], meses: { 2026: [1, …, 8], … } }
 */
export const loadComexPeriodos = async (
  query: SqlQuery,
  hoje: Date,
  operacao: ComexOperacao,
): Promise<PeriodosMensais> => {
  const rows = await query<{ ano_mes: NumericCell }>(
    comexPeriodosSql(operacao),
    [candidatosAnoMes(hoje)],
  );

  return periodosDe(rows.map((row) => toNumber(row.ano_mes)));
};

/**
 * Anos e meses com exportação no banco (ver `loadComexPeriodos`).
 *
 * @example await loadExportacaoPeriodos(queryDataDb, new Date()) // { anos: [2026, 2025, …, 2010], meses: { 2026: [1, …, 8], … } }
 */
export const loadExportacaoPeriodos = (
  query: SqlQuery,
  hoje: Date,
): Promise<PeriodosMensais> => loadComexPeriodos(query, hoje, "Exportação");

/**
 * As seções do Sistema Harmonizado para o filtro "Seção".
 *
 * @example await loadExportacaoSecoes(queryDataDb) // [{ codigo: "I", nome: "Animais vivos e produtos do reino animal" }, …]
 */
export const loadExportacaoSecoes = async (
  query: SqlQuery,
): Promise<ExportacaoSecaoOpcao[]> =>
  query<ExportacaoSecaoOpcao>(EXPORTACAO_SECOES_SQL, []);
