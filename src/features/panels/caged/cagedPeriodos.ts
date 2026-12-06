import {
  type PeriodosMensais,
  periodosDe,
} from "@/features/panels/periodoMensal";
import {
  type NumericCell,
  type SqlQuery,
  toNumber,
} from "@/features/panels/territorialSql";

// Os meses com movimentação, da view agregada (índice único começa por
// `(ano, co_mes)`). IMPORTANT: nunca dos microdados (`mvw_caged_<ano>`), que
// passam do `statement_timeout` de 15 s.
export const CAGED_PERIODOS_SQL = `SELECT DISTINCT ano * 100 + co_mes AS ano_mes
  FROM eco_caged.vw_caged_setor ORDER BY 1`;

/**
 * Anos e meses com dado do CAGED no banco.
 *
 * @example await loadCagedPeriodos(queryDataDb) // { anos: [2026, 2025], meses: { 2025: [1, …, 12], 2026: [1, …, 8] } }
 */
export const loadCagedPeriodos = async (
  query: SqlQuery,
): Promise<PeriodosMensais> => {
  const rows = await query<{ ano_mes: NumericCell }>(CAGED_PERIODOS_SQL, []);

  return periodosDe(rows.map((row) => toNumber(row.ano_mes)));
};
