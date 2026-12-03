import {
  type PeriodosMensais,
  periodosYearRange,
  pickMes,
} from "@/features/panels/periodoMensal";
import {
  buildTerritorialSearch,
  firstValue,
  parseTerritorialFilters,
  type SearchParams,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";

// As três páginas do Power BI do CAGED, que viram abas acima da barra de
// filtros, como na Exportação. Setor e Demografia ainda mostram o aviso de
// preparação.
export const CAGED_VISOES = [
  { key: "geral", label: "Visão Geral" },
  { key: "setor", label: "Setor" },
  { key: "demografia", label: "Demografia" },
] as const;

export type CagedVisao = (typeof CAGED_VISOES)[number]["key"];

// `mes`: 1 a 12, um mês só, como na Exportação.
export type CagedFilters = TerritorialFilters & {
  mes: number;
  visao: CagedVisao;
};

const MESES_DO_ANO = Array.from({ length: 12 }, (_, index) => index + 1);

// Os meses que a `eco_caged.vw_caged_setor` traz, conferidos no gamma em
// 03/12/2026 (2025-01 a 2026-08). Só valem quando a consulta dos períodos
// falha: a página então mostra o erro nos cards, e os filtros precisam de
// algum ano e mês.
export const CAGED_FALLBACK_PERIODOS: PeriodosMensais = {
  anos: [2026, 2025],
  meses: { 2025: MESES_DO_ANO, 2026: MESES_DO_ANO.slice(0, 8) },
};

/**
 * Filtros padrão: Nordeste, o ano mais recente e o último mês com dado dele,
 * aba Visão Geral.
 *
 * @example defaultCagedFilters(CAGED_FALLBACK_PERIODOS) // { ano: 2026, area: "nordeste", mes: 8, visao: "geral" }
 */
export const defaultCagedFilters = (
  periodos: PeriodosMensais,
): CagedFilters => {
  const ano = periodos.anos[0];

  return {
    ano,
    area: "nordeste",
    mes: pickMes(periodos, ano, 12),
    visao: "geral",
  };
};

const parseVisao = (value?: string): CagedVisao =>
  CAGED_VISOES.find((item) => item.key === value)?.key ?? "geral";

/**
 * Lê os filtros da URL: os territoriais, o mês (o último com dado quando
 * falta, é inválido ou o ano não o tem) e a aba.
 *
 * @example parseCagedFilters({ ano: "2025", mes: "12", visao: "setor" }, periodos) // { ano: 2025, area: "nordeste", mes: 12, visao: "setor" }
 */
export const parseCagedFilters = (
  params: SearchParams,
  periodos: PeriodosMensais,
): CagedFilters => {
  const territorial = parseTerritorialFilters(
    params,
    periodosYearRange(periodos),
  );

  return {
    ...territorial,
    mes: pickMes(periodos, territorial.ano, Number(firstValue(params.mes))),
    visao: parseVisao(firstValue(params.visao)),
  };
};

/**
 * Busca da URL dos filtros: o que difere do padrão, com a aba no fim.
 *
 * @example buildCagedSearch({ ano: 2026, area: "nordeste", mes: 3, visao: "demografia" }, periodos) // "?mes=3&visao=demografia"
 */
export const buildCagedSearch = (
  filters: CagedFilters,
  periodos: PeriodosMensais,
): string => {
  const defaults = defaultCagedFilters(periodos);
  const params = new URLSearchParams(
    buildTerritorialSearch(filters, periodosYearRange(periodos)),
  );

  // O mês padrão muda com o ano: só o do ano padrão sai da URL.
  if (filters.ano !== defaults.ano || filters.mes !== defaults.mes)
    params.set("mes", String(filters.mes));
  if (filters.visao !== "geral") params.set("visao", filters.visao);
  const search = params.toString();

  return search ? `?${search}` : "";
};

/**
 * Os filtros estão no padrão (a aba não conta: "Limpar filtros" a mantém)?
 *
 * @example isDefaultCagedFilters({ ano: 2026, area: "nordeste", mes: 8, visao: "setor" }, periodos) // true
 */
export const isDefaultCagedFilters = (
  filters: CagedFilters,
  periodos: PeriodosMensais,
): boolean => {
  const defaults = defaultCagedFilters(periodos);

  return (
    filters.ano === defaults.ano &&
    filters.mes === defaults.mes &&
    filters.area === defaults.area &&
    !filters.uf?.length &&
    !filters.mun?.length
  );
};
