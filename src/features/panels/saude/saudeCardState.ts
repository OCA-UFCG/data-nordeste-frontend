import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadSaudePanel`). Como no PIB, o mapa usa os municípios da área inteira e
// ignora Estado e Município; a evolução mostra todos os anos e ignora o Ano.
const SAUDE_CARD_DEPENDENCIES = {
  bigNumbers: ["area", "uf", "mun", "ano"],
  evolucao: ["area", "uf", "mun"],
  map: ["area", "ano"],
  tipos: ["area", "uf", "mun", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type SaudeCardKey = keyof typeof SAUDE_CARD_DEPENDENCIES;

export type SaudeCardStates = Record<SaudeCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de estabelecimentos de saúde enquanto um
 * filtro carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveSaudeCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).evolucao // "ok"
 */
export const resolveSaudeCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): SaudeCardStates =>
  resolveDependentCardStates(status, current, SAUDE_CARD_DEPENDENCIES);
