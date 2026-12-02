import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadIdhmPanel`). A série traz os três Censos e ignora o Ano; o mapa usa os
// municípios da área inteira e ignora Estado e Município.
const IDHM_CARD_DEPENDENCIES = {
  indicadores: ["area", "uf", "mun", "ano"],
  serie: ["area", "uf", "mun"],
  map: ["area", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type IdhmCardKey = keyof typeof IDHM_CARD_DEPENDENCIES;

export type IdhmCardStates = Record<IdhmCardKey, PanelCardState>;

/**
 * Estado de cada card do painel do IDHM enquanto um filtro carrega: só o card
 * cujo dado muda fica esmaecido.
 *
 * @example resolveIdhmCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2000 } }, filters).serie // "ok"
 */
export const resolveIdhmCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): IdhmCardStates =>
  resolveDependentCardStates(status, current, IDHM_CARD_DEPENDENCIES);
