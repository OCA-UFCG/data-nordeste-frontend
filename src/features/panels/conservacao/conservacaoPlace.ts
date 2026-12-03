import {
  CONSERVACAO_DEFAULT_FILTERS,
  describeConservacaoYears,
  type ConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";

// Todos os anos marcados, do mais antigo ao mais recente ("1947, 2010").
const yearChip = (anos?: readonly number[]) => {
  if (!anos) return "Ano: Todos";
  if (!anos.length) return "Ano: Nenhum";

  return `Ano: ${[...anos].sort((a, b) => a - b).join(", ")}`;
};

/**
 * Chips do "Compartilhar" do card além dos de lugar (`extraChips` do
 * `useProtoCardMenuValue`): os anos marcados (ou "Todos"/"Nenhum") e a
 * Esfera. O `ano` territorial é sempre 0, então os chips de lugar não
 * trazem "Ano: …".
 *
 * @example describeConservacaoExtraChips({ ano: 0, area: "nordeste" }) // ["Ano: Todos", "Esfera: Todos"]
 */
export const describeConservacaoExtraChips = (
  filters: ConservacaoFilters,
): string[] => [yearChip(filters.anos), `Esfera: ${filters.esfera ?? "Todos"}`];

/**
 * Os filtros estão no padrão (todos os anos, Nordeste, sem lugar nem
 * esfera)? Decide se o "Limpar filtros" fica desligado.
 *
 * @example isDefaultConservacaoFilters({ ano: 0, area: "nordeste" }) // true
 */
export const isDefaultConservacaoFilters = (
  filters: ConservacaoFilters,
): boolean =>
  filters.area === CONSERVACAO_DEFAULT_FILTERS.area &&
  !filters.anos &&
  !filters.uf &&
  !filters.mun &&
  !filters.esfera;

/**
 * Subtítulo dos cards: o lugar e os anos marcados.
 *
 * @example describeConservacaoPlaceYear("Nordeste", [2010, 1947]) // "Nordeste · 1947 e 2010"
 */
export const describeConservacaoPlaceYear = (
  place: string,
  anos: readonly number[] | undefined,
): string => `${place} · ${describeConservacaoYears(anos)}`;
