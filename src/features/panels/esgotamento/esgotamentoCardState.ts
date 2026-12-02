import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadEsgotamentoPanel`): a série mostra os três censos e ignora o Ano; o
// mapa usa a área inteira e ignora Estado e Município; o ranking segue o
// Estado, mas não o Município.
const ESGOTAMENTO_CARD_DEPENDENCIES = {
  bigNumbers: ["area", "uf", "mun", "ano"],
  serie: ["area", "uf", "mun"],
  tipos: ["area", "uf", "mun", "ano"],
  map: ["area", "ano"],
  ranking: ["area", "uf", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type EsgotamentoCardKey = keyof typeof ESGOTAMENTO_CARD_DEPENDENCIES;

export type EsgotamentoCardStates = Record<EsgotamentoCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de esgotamento sanitário enquanto um filtro
 * carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveEsgotamentoCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveEsgotamentoCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): EsgotamentoCardStates =>
  resolveDependentCardStates(status, current, ESGOTAMENTO_CARD_DEPENDENCIES);
