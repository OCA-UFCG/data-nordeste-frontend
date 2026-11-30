import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadAnalfabetismoPanel`). Como no PIB e na Aridez, o mapa usa os municípios
// da área inteira e ignora Estado e Município; a série mostra os três censos
// e ignora o Ano.
const ANALFABETISMO_CARD_DEPENDENCIES = {
  bigNumber: ["area", "uf", "mun", "ano"],
  porte: ["area", "uf", "mun", "ano"],
  map: ["area", "ano"],
  corIdade: ["area", "uf", "mun", "ano"],
  meta: ["area", "uf", "mun", "ano"],
  serie: ["area", "uf", "mun"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type AnalfabetismoCardKey = keyof typeof ANALFABETISMO_CARD_DEPENDENCIES;

export type AnalfabetismoCardStates = Record<
  AnalfabetismoCardKey,
  PanelCardState
>;

/**
 * Estado de cada card do painel de analfabetismo enquanto um filtro carrega:
 * só o card cujo dado muda fica esmaecido.
 *
 * @example resolveAnalfabetismoCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveAnalfabetismoCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): AnalfabetismoCardStates =>
  resolveDependentCardStates(status, current, ANALFABETISMO_CARD_DEPENDENCIES);
