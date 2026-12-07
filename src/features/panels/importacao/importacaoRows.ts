import { loadComexPeriodos } from "@/features/panels/exportacao/exportacaoPeriodos";
import {
  comexMunicipios,
  comexRows,
} from "@/features/panels/exportacao/exportacaoRows";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import type { SqlQuery } from "@/features/panels/territorialSql";

/**
 * Importações por município, mês, país de origem, seção e produto: a mesma
 * matview da exportação (`mv_comex_municipal_mensal`), com
 * `tipo_operacao = 'Importação'`.
 *
 * @example `SELECT SUM(fob) FROM ${IMPORTACAO_ROWS} WHERE ano_mes = 202608`
 */
export const IMPORTACAO_ROWS = comexRows("Importação");

// Opções de Estado e Município: os que importaram algo no ano.
export const IMPORTACAO_MUNICIPIOS = comexMunicipios("Importação");

/**
 * Anos e meses com importação no banco.
 *
 * @example await loadImportacaoPeriodos(queryDataDb, new Date()) // { anos: [2026, …, 2010], meses: { 2026: [1, …, 8], … } }
 */
export const loadImportacaoPeriodos = (
  query: SqlQuery,
  hoje: Date,
): Promise<PeriodosMensais> => loadComexPeriodos(query, hoje, "Importação");
