import {
  buildTerritorialSearch,
  firstValue,
  parseTerritorialFilters,
  type SearchParams,
  type TerritorialFilters,
  type YearRange,
} from "@/features/panels/territorialFilters";

// O `ano` dos filtros territoriais fica sempre em 0: este painel não tem um
// ano só. Os anos marcados no filtro vão em `anos` (decisão de 02/12/2026:
// lista de marcar, e nenhum marcado é "Todos").
export const CONSERVACAO_ALL_YEARS = 0;

// DO NOT CHANGE: vira parâmetro do SQL; só estes três valores existem na view.
export const CONSERVACAO_ESFERAS = [
  "Federal",
  "Estadual",
  "Municipal",
] as const;

export type ConservacaoEsfera = (typeof CONSERVACAO_ESFERAS)[number];

export type ConservacaoFilters = TerritorialFilters & {
  esfera?: ConservacaoEsfera;

  // Anos de criação marcados, do mais recente ao mais antigo; ausente é
  // "Todos" (a lista toda marcada) e `[]` é nenhum marcado.
  anos?: number[];
};

export const CONSERVACAO_DEFAULT_FILTERS: ConservacaoFilters = {
  ano: CONSERVACAO_ALL_YEARS,
  area: "nordeste",
};

// Só para reaproveitar o parse de Área, Estado e Município (e o
// `useTerritorialPanel`, que pede uma faixa): o Ano deste painel é validado
// contra os anos do banco, não contra uma faixa.
export const CONSERVACAO_PLACE_RANGE: YearRange = { first: 0, last: 0 };

const isEsfera = (value?: string): value is ConservacaoEsfera =>
  CONSERVACAO_ESFERAS.some((esfera) => esfera === value);

const YEAR_PATTERN = /^\d{4}$/;

// `?ano=nenhum`: o "Todos" do filtro desmarcou a lista inteira.
export const CONSERVACAO_NO_YEARS_PARAM = "nenhum";

// Só o formato aqui; se a Área tem UC criada em cada ano, quem confere é
// `loadConservacaoPanel`, que já lê os anos do banco.
const parseYears = (value: string | string[] | undefined) => {
  if ([value ?? []].flat().includes(CONSERVACAO_NO_YEARS_PARAM)) return [];
  const valid = [value ?? []]
    .flat()
    .filter((year) => YEAR_PATTERN.test(year))
    .map(Number);
  const anos = [...new Set(valid)].sort((a, b) => b - a);

  return anos.length ? anos : undefined;
};

/**
 * Lê os filtros do painel da URL: os anos marcados (`?ano=2010&ano=1947`),
 * sem repetidos, do mais recente ao mais antigo; `?ano=nenhum` é nenhum ano
 * marcado (`[]`). Nenhum ano válido, ou esfera desconhecida, é "Todos".
 *
 * @example parseConservacaoFilters({ ano: ["1947", "2010"], esfera: "Federal" }) // { ano: 0, anos: [2010, 1947], area: "nordeste", esfera: "Federal" }
 */
export const parseConservacaoFilters = (
  params: SearchParams,
): ConservacaoFilters => {
  const places = parseTerritorialFilters(params, CONSERVACAO_PLACE_RANGE);
  const esfera = firstValue(params.esfera);
  const anos = parseYears(params.ano);

  return {
    ...places,
    ano: CONSERVACAO_ALL_YEARS,
    ...(anos ? { anos } : {}),
    ...(isEsfera(esfera) ? { esfera } : {}),
  };
};

/**
 * Query string dos filtros, só com o que difere do padrão (Todos, Nordeste).
 * Vários anos repetem o parâmetro, como Estado e Município.
 *
 * @example buildConservacaoSearch({ ano: 0, anos: [2010], area: "nordeste", esfera: "Estadual" }) // "?ano=2010&esfera=Estadual"
 */
export const buildConservacaoSearch = ({
  esfera,
  anos,
  ...filters
}: ConservacaoFilters): string => {
  const params = new URLSearchParams(
    buildTerritorialSearch(
      { ...filters, ano: CONSERVACAO_ALL_YEARS },
      CONSERVACAO_PLACE_RANGE,
    ),
  );

  if (anos?.length === 0) params.set("ano", CONSERVACAO_NO_YEARS_PARAM);
  anos?.forEach((ano) => params.append("ano", String(ano)));
  if (esfera) params.set("esfera", esfera);
  const search = params.toString();

  return search ? `?${search}` : "";
};

// A partir de três anos, só a contagem ("3 anos"), como os municípios.
const MAX_NAMED_YEARS = 2;

/**
 * Os anos marcados como aparecem nos subtítulos dos cards, do mais antigo
 * ao mais recente.
 *
 * @example describeConservacaoYears([2010, 1947]) // "1947 e 2010"
 */
export const describeConservacaoYears = (anos?: readonly number[]): string => {
  if (!anos) return "todos os anos";
  if (!anos.length) return "nenhum ano";
  if (anos.length > MAX_NAMED_YEARS) return `${anos.length} anos`;

  return [...anos].sort((a, b) => a - b).join(" e ");
};
