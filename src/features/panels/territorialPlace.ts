import {
  defaultTerritorialFilters,
  NO_YEAR,
  type TerritorialFilters,
  withYear,
  type YearRange,
} from "@/features/panels/territorialFilters";
import {
  areaLabel,
  describeSelectedMunicipios,
  describeSelectedUfs,
  selectedMunicipioNames,
  selectedUfNames,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";

/**
 * Lugar dos subtítulos dos cards: a área, depois os estados e os municípios
 * escolhidos, separados por " · ". Com muitos, resume como o "Mostrando".
 *
 * @example describeTerritorialPlace(selection) // "Semiárido · Pernambuco · Recife (PE)"
 */
export const describeTerritorialPlace = (
  selection: TerritorialSelection,
): string =>
  [
    areaLabel(selection.filters.area),
    describeSelectedUfs(selection),
    describeSelectedMunicipios(selection),
  ]
    .filter((part): part is string => part !== null)
    .join(" · ");

/**
 * A mesma seleção sem os municípios, para o card cujo dado ignora o filtro de
 * Município (o top 5 do estado ou da área): o subtítulo não deve nomear um
 * município que o card não mostra.
 *
 * @example describeTerritorialPlace(dropSelectedMunicipios(selection)) // "Nordeste · Ceará"
 */
export const dropSelectedMunicipios = <Selection extends TerritorialSelection>(
  selection: Selection,
): Selection => ({
  ...selection,
  filters: { ...selection.filters, mun: undefined },
});

const listOrAll = (names: string[]): string =>
  names.length ? names.join(", ") : "Todos";

/**
 * Chips do "Compartilhar" do card: ano, área, estados e municípios, com
 * "Todos" quando o filtro está vazio. `showArea={false}`: sem a área, para o
 * painel que não tem o filtro de Área (o IDHM).
 *
 * @example describeTerritorialShareChips(selection) // ["Ano: 2022", "Área: Nordeste", "Estado: Todos", "Município: Todos"]
 */
export const describeTerritorialShareChips = (
  selection: TerritorialSelection,
  showArea = true,
): string[] => [
  ...(selection.filters.ano === NO_YEAR
    ? []
    : [`Ano: ${selection.filters.ano}`]),
  ...(showArea ? [`Área: ${areaLabel(selection.filters.area)}`] : []),
  `Estado: ${listOrAll(selectedUfNames(selection))}`,
  `Município: ${listOrAll(selectedMunicipioNames(selection))}`,
];

/**
 * Os filtros estão no padrão (Nordeste, último ano, sem estado nem município)?
 * Decide se o "Limpar filtros" fica desligado.
 *
 * @example isDefaultTerritorialFilters({ ano: 2022, area: "nordeste" }, range) // true
 */
export const isDefaultTerritorialFilters = (
  filters: TerritorialFilters,
  range: YearRange,
): boolean => {
  const defaults = defaultTerritorialFilters(range);

  // Lista vazia (`[]`, do clique no mapa) é o mesmo que sem estado.
  return (
    filters.ano === defaults.ano &&
    filters.area === defaults.area &&
    !filters.uf?.length &&
    !filters.mun?.length
  );
};

/**
 * Texto do botão "Ver …" do aviso de dados vazios: o padrão do painel.
 *
 * @example describeDefaultPlaceLabel(range) // "Ver Nordeste · 2022"
 */
export const describeDefaultPlaceLabel = (range: YearRange): string => {
  const defaults = defaultTerritorialFilters(range);
  const place = describeTerritorialPlace({
    filters: defaults,
    ufs: [],
    municipios: [],
  });

  return withYear(`Ver ${place}`, defaults.ano);
};
