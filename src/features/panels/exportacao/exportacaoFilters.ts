import {
  buildTerritorialSearch,
  firstValue,
  listYears,
  parseTerritorialFilters,
  type SearchParams,
  type TerritorialFilters,
  type YearRange,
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

// Meses com dado em cada ano, do banco (`loadExportacaoPeriodos`). `anos` vai
// do mais recente ao mais antigo, como `listYears`.
export type ExportacaoPeriodos = {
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

// Os anos que a matview traz (2010 e 2020 em diante), conferidos no gamma em
// 02/12/2026. Só valem quando a consulta dos períodos falha: a página então
// mostra o erro nos cards, e os filtros precisam de algum ano.
export const EXPORTACAO_FALLBACK_PERIODOS: ExportacaoPeriodos = {
  anos: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2010],
  meses: {},
};

const SECAO_PATTERN = /^[IVX]{1,5}$/;

/**
 * Faixa de anos dos filtros territoriais a partir dos períodos do banco.
 *
 * @example exportacaoYearRange({ anos: [2026, 2010], meses: {} }) // { first: 2010, last: 2026, available: [2026, 2010] }
 */
export const exportacaoYearRange = ({
  anos,
}: ExportacaoPeriodos): YearRange => ({
  first: anos[anos.length - 1],
  last: anos[0],
  available: anos,
});

/**
 * Meses com dado no ano; sem a lista do banco, os doze.
 *
 * @example mesesDoAno({ anos: [2026], meses: { 2026: [1, 2] } }, 2026) // [1, 2]
 */
export const mesesDoAno = (
  periodos: ExportacaoPeriodos,
  ano: number,
): number[] =>
  periodos.meses[ano]?.length
    ? periodos.meses[ano]
    : MESES.map((_, index) => index + 1);

// O mês pedido, se o ano o tem; senão, o último mês com dado (o Power BI abre
// no mês mais recente).
const pickMes = (periodos: ExportacaoPeriodos, ano: number, mes: number) => {
  const meses = mesesDoAno(periodos, ano);

  return meses.includes(mes) ? mes : meses[meses.length - 1];
};

/**
 * Filtros padrão: Nordeste, o ano mais recente e o último mês dele, aba Geral.
 *
 * @example defaultExportacaoFilters({ anos: [2026], meses: { 2026: [1, 8] } }) // { ano: 2026, area: "nordeste", mes: 8, visao: "geral" }
 */
export const defaultExportacaoFilters = (
  periodos: ExportacaoPeriodos,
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
  periodos: ExportacaoPeriodos,
): ExportacaoFilters => {
  const territorial = parseTerritorialFilters(
    params,
    exportacaoYearRange(periodos),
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
  periodos: ExportacaoPeriodos,
): string => {
  const defaults = defaultExportacaoFilters(periodos);
  const params = new URLSearchParams(
    buildTerritorialSearch(filters, exportacaoYearRange(periodos)),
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
  periodos: ExportacaoPeriodos,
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

/**
 * Nome do mês com o ano, como nos subtítulos do Figma.
 *
 * @example describeMesAno(10, 2026) // "outubro de 2026"
 */
export const describeMesAno = (mes: number, ano: number): string =>
  `${MESES[mes - 1]} de ${ano}`;

/**
 * Meses de uma série mensal: "janeiro a agosto de 2026" (do primeiro ao
 * último com dado); um mês só, "agosto de 2026".
 *
 * @example describeMesesDoAno([1, 2, 8], 2026) // "janeiro a agosto de 2026"
 */
export const describeMesesDoAno = (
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
 * Nome do mês com inicial maiúscula, como nas opções do filtro.
 *
 * @example mesLabel(8) // "Agosto"
 */
export const mesLabel = (mes: number): string => {
  const nome = MESES[mes - 1];

  return nome.charAt(0).toUpperCase() + nome.slice(1);
};

/**
 * Anos do filtro, do mais recente ao mais antigo.
 *
 * @example exportacaoYears({ anos: [2026, 2010], meses: {} }) // [2026, 2010]
 */
export const exportacaoYears = (periodos: ExportacaoPeriodos): number[] =>
  listYears(exportacaoYearRange(periodos));
