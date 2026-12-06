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

// As três páginas do Power BI ("Exportação", "por produtos" e "por mercado"),
// que viram abas acima da barra de filtros, como no IDH.
export const EXPORTACAO_VISOES = [
  { key: "geral", label: "Geral" },
  { key: "produto", label: "Produto" },
  { key: "mercado", label: "Mercado" },
] as const;

export type ExportacaoVisao = (typeof EXPORTACAO_VISOES)[number]["key"];

// `mes`: 1 a 12, um mês só (a segmentação "Mês" do Power BI é de escolha
// única). `secao`: código romano da seção do SH ("V"), só nas abas Produto e
// Mercado; sem ela, todas as seções.
export type ExportacaoFilters = TerritorialFilters & {
  mes: number;
  secao?: string;
  visao: ExportacaoVisao;
};

// Os anos que a matview traz (2010 e 2020 em diante), conferidos no gamma em
// 02/12/2026. Só valem quando a consulta dos períodos falha: a página então
// mostra o erro nos cards, e os filtros precisam de algum ano.
export const EXPORTACAO_FALLBACK_PERIODOS: PeriodosMensais = {
  anos: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2010],
  meses: {},
};

const SECAO_PATTERN = /^[IVX]{1,5}$/;

/**
 * Filtros padrão: Nordeste, o ano mais recente e o último mês dele, aba Geral.
 *
 * @example defaultExportacaoFilters({ anos: [2026], meses: { 2026: [1, 8] } }) // { ano: 2026, area: "nordeste", mes: 8, visao: "geral" }
 */
export const defaultExportacaoFilters = (
  periodos: PeriodosMensais,
): ExportacaoFilters => {
  const ano = periodos.anos[0];

  return {
    ano,
    area: "nordeste",
    mes: pickMes(periodos, ano, 12),
    visao: "geral",
  };
};

const parseVisao = (value?: string): ExportacaoVisao =>
  EXPORTACAO_VISOES.find((item) => item.key === value)?.key ?? "geral";

/**
 * Lê os filtros da URL: os territoriais, o mês (o último com dado quando falta
 * ou o ano não o tem), a seção (código romano) e a aba.
 *
 * @example parseExportacaoFilters({ ano: "2025", mes: "3", secao: "V", visao: "produto" }, periodos) // { ano: 2025, area: "nordeste", mes: 3, secao: "V", visao: "produto" }
 */
export const parseExportacaoFilters = (
  params: SearchParams,
  periodos: PeriodosMensais,
): ExportacaoFilters => {
  const territorial = parseTerritorialFilters(
    params,
    periodosYearRange(periodos),
  );
  const secao = firstValue(params.secao)?.toUpperCase();

  return {
    ...territorial,
    mes: pickMes(periodos, territorial.ano, Number(firstValue(params.mes))),
    ...(secao && SECAO_PATTERN.test(secao) ? { secao } : {}),
    visao: parseVisao(firstValue(params.visao)),
  };
};

/**
 * Busca da URL dos filtros: o que difere do padrão, com a aba no fim.
 *
 * @example buildExportacaoSearch({ ano: 2026, area: "nordeste", mes: 3, visao: "mercado" }, periodos) // "?mes=3&visao=mercado"
 */
export const buildExportacaoSearch = (
  filters: ExportacaoFilters,
  periodos: PeriodosMensais,
): string => {
  const defaults = defaultExportacaoFilters(periodos);
  const params = new URLSearchParams(
    buildTerritorialSearch(filters, periodosYearRange(periodos)),
  );

  // O mês padrão muda com o ano: só o do ano padrão sai da URL.
  if (filters.ano !== defaults.ano || filters.mes !== defaults.mes)
    params.set("mes", String(filters.mes));
  if (filters.secao) params.set("secao", filters.secao);
  if (filters.visao !== "geral") params.set("visao", filters.visao);
  const search = params.toString();

  return search ? `?${search}` : "";
};

/**
 * Os filtros estão no padrão (a aba não conta: "Limpar filtros" a mantém)?
 *
 * @example isDefaultExportacaoFilters({ ano: 2026, area: "nordeste", mes: 8, visao: "produto" }, periodos) // true
 */
export const isDefaultExportacaoFilters = (
  filters: ExportacaoFilters,
  periodos: PeriodosMensais,
): boolean => {
  const defaults = defaultExportacaoFilters(periodos);

  return (
    filters.ano === defaults.ano &&
    filters.mes === defaults.mes &&
    filters.area === defaults.area &&
    !filters.uf?.length &&
    !filters.mun?.length &&
    !filters.secao
  );
};
