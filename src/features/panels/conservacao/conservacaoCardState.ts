import type { ConservacaoFilters } from "@/features/panels/conservacao/conservacaoFilters";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

const EVERY_FILTER = ["area", "uf", "mun", "esfera", "anos"] as const;

// De quais filtros o dado de cada card depende (as consultas de
// `loadConservacaoPanel`): o acumulado mostra a série inteira e ignora os
// anos marcados.
const CONSERVACAO_CARD_DEPENDENCIES = {
  bigNumbers: EVERY_FILTER,
  acumulado: ["area", "uf", "mun", "esfera"],
  maiores: EVERY_FILTER,
  plano: EVERY_FILTER,
  integral: EVERY_FILTER,
  sustentavel: EVERY_FILTER,
} as const satisfies Record<string, readonly (keyof ConservacaoFilters)[]>;

export type ConservacaoCardKey = keyof typeof CONSERVACAO_CARD_DEPENDENCIES;

export type ConservacaoCardStates = Record<ConservacaoCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de Unidades de Conservação enquanto um
 * filtro carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveConservacaoCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).acumulado // "ok"
 */
export const resolveConservacaoCardStates = (
  status: PanelLoadRequest<ConservacaoFilters>,
  current: ConservacaoFilters,
): ConservacaoCardStates =>
  resolveDependentCardStates(status, current, CONSERVACAO_CARD_DEPENDENCIES);
