import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadRuaPanel`). A evolução (famílias e pessoas, perfil, Bolsa Família)
// mostra todos os anos e ignora o Ano; o mapa usa os municípios da área
// inteira e ignora Estado e Município; o ranking é o top 5 do estado ou da
// área e ignora o Município.
const RUA_CARD_DEPENDENCIES = {
  bigNumbers: ["area", "uf", "mun", "ano"],
  familiasPessoas: ["area", "uf", "mun"],
  perfil: ["area", "uf", "mun"],
  bolsaFamilia: ["area", "uf", "mun"],
  map: ["area", "ano"],
  renda: ["area", "uf", "mun", "ano"],
  ranking: ["area", "uf", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type RuaCardKey = keyof typeof RUA_CARD_DEPENDENCIES;

export type RuaCardStates = Record<RuaCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de população em situação de rua enquanto um
 * filtro carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveRuaCardStates({ failed: false, retrying: false, pending: { ...filters, mun: ["2304400"] } }, filters).ranking // "ok"
 */
export const resolveRuaCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): RuaCardStates =>
  resolveDependentCardStates(status, current, RUA_CARD_DEPENDENCIES);
