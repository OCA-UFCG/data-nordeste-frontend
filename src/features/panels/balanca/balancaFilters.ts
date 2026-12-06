import {
  buildExportacaoSearch,
  defaultExportacaoFilters,
  type ExportacaoFilters,
  isDefaultExportacaoFilters,
  parseExportacaoFilters,
} from "@/features/panels/exportacao/exportacaoFilters";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import type { SearchParams } from "@/features/panels/territorialFilters";

// INTENTIONAL: os filtros da balança são os da exportação sem a Seção e sem
// as abas (Ano, Mês, Área, Estado e Município), sobre os mesmos anos e meses
// da matview: as regras de mês padrão e de URL ficam num lugar só.
export type BalancaFilters = Omit<ExportacaoFilters, "secao" | "visao">;

const comoExportacao = (filters: BalancaFilters): ExportacaoFilters => ({
  ...filters,
  visao: "geral",
});

const semAba = ({
  ano,
  area,
  uf,
  mun,
  mes,
}: ExportacaoFilters): BalancaFilters => ({
  ano,
  area,
  mes,
  ...(uf ? { uf } : {}),
  ...(mun ? { mun } : {}),
});

/**
 * Filtros padrão: Nordeste, o ano mais recente e o último mês dele.
 *
 * @example defaultBalancaFilters({ anos: [2026], meses: { 2026: [1, 8] } }) // { ano: 2026, area: "nordeste", mes: 8 }
 */
export const defaultBalancaFilters = (
  periodos: PeriodosMensais,
): BalancaFilters => semAba(defaultExportacaoFilters(periodos));

/**
 * Lê os filtros da URL: os territoriais e o mês (o último com dado quando
 * falta ou o ano não o tem). `secao` e `visao` são ignorados.
 *
 * @example parseBalancaFilters({ ano: "2025", mes: "3" }, periodos) // { ano: 2025, area: "nordeste", mes: 3 }
 */
export const parseBalancaFilters = (
  params: SearchParams,
  periodos: PeriodosMensais,
): BalancaFilters => semAba(parseExportacaoFilters(params, periodos));

/**
 * Busca da URL dos filtros: só o que difere do padrão.
 *
 * @example buildBalancaSearch({ ano: 2026, area: "nordeste", mes: 3 }, periodos) // "?mes=3"
 */
export const buildBalancaSearch = (
  filters: BalancaFilters,
  periodos: PeriodosMensais,
): string => buildExportacaoSearch(comoExportacao(filters), periodos);

/**
 * Os filtros estão no padrão?
 *
 * @example isDefaultBalancaFilters({ ano: 2026, area: "nordeste", mes: 8 }, periodos) // true
 */
export const isDefaultBalancaFilters = (
  filters: BalancaFilters,
  periodos: PeriodosMensais,
): boolean => isDefaultExportacaoFilters(comoExportacao(filters), periodos);
