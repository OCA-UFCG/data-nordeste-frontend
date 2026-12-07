import {
  type ExportacaoFilters,
  parseExportacaoFilters,
} from "@/features/panels/exportacao/exportacaoFilters";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import type { SearchParams } from "@/features/panels/territorialFilters";

// As duas páginas do protótipo ("Geral" e "Por produto"), que viram abas
// acima da barra de filtros, como na exportação.
export const IMPORTACAO_VISOES = [
  { key: "geral", label: "Geral" },
  { key: "produto", label: "Por produto" },
] as const;

export type ImportacaoVisao = (typeof IMPORTACAO_VISOES)[number]["key"];

// INTENTIONAL: os mesmos filtros da exportação (Ano, Mês, território e, fora
// da Geral, Seção), para reaproveitar a URL, a barra e as consultas
// (`comexQueries`). Só a aba muda: a importação não tem "mercado".
export type ImportacaoFilters = ExportacaoFilters & { visao: ImportacaoVisao };

const parseVisao = (value: string): ImportacaoVisao =>
  value === "produto" ? "produto" : "geral";

/**
 * Lê os filtros da URL como a exportação; aba desconhecida (inclusive
 * "mercado") abre a Geral.
 *
 * @example parseImportacaoFilters({ mes: "3", visao: "mercado" }, periodos) // { ano: 2026, area: "nordeste", mes: 3, visao: "geral" }
 */
export const parseImportacaoFilters = (
  params: SearchParams,
  periodos: PeriodosMensais,
): ImportacaoFilters => {
  const filters = parseExportacaoFilters(params, periodos);

  return { ...filters, visao: parseVisao(filters.visao) };
};
