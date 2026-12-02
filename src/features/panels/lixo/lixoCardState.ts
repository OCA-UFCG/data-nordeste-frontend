import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadLixoPanel`. IMPORTANT: a série ignora o ano (são os dois censos) e o
// mapa só depende da área e do ano (os municípios vêm todos, e o zoom dele
// troca a UF sem esmaecer, como no PIB e na imunização).
const LIXO_CARD_DEPENDENCIES = {
  bigNumbers: ["ano", "area", "uf", "mun"],
  serie: ["area", "uf", "mun"],
  destinos: ["ano", "area", "uf", "mun"],
  map: ["ano", "area"],
  municipios: ["ano", "area", "uf", "mun"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

export type LixoCardKey = keyof typeof LIXO_CARD_DEPENDENCIES;

export type LixoCardStates = Record<LixoCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda. Trocar o ano mantém a série; trocar o estado mantém o mapa.
 *
 * @example resolveLixoCardStates({ failed: false, retrying: false, pending: { ...filters, ano: 2010 } }, filters).serie // "ok"
 */
export const resolveLixoCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): LixoCardStates =>
  resolveDependentCardStates(status, current, LIXO_CARD_DEPENDENCIES);
