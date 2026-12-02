import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende (as consultas de
// `loadMortalidadePanel`). Como no PIB, o mapa usa os municípios da área
// inteira; a série mostra todos os anos; os rankings de estados e municípios
// ignoram o Município (um ranking de um município só não diz nada).
const MORTALIDADE_CARD_DEPENDENCIES = {
  bigNumbers: ["area", "uf", "mun", "ano"],
  serie: ["area", "uf", "mun"],
  map: ["area", "ano"],
  estados: ["area", "uf", "ano"],
  municipios: ["area", "uf", "ano"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type MortalidadeCardKey = keyof typeof MORTALIDADE_CARD_DEPENDENCIES;

export type MortalidadeCardStates = Record<MortalidadeCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de mortalidade infantil enquanto um filtro
 * carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveMortalidadeCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveMortalidadeCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): MortalidadeCardStates =>
  resolveDependentCardStates(status, current, MORTALIDADE_CARD_DEPENDENCIES);
