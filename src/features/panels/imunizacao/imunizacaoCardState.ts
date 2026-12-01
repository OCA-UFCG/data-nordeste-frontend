import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadImunizacaoPanel`. IMPORTANT: o mapa só depende da área e do ano (o
// recorte e a cobertura de cada estado no hover); os municípios vêm todos, e o
// zoom dele troca a UF sem esmaecer (como no PIB e na alfabetização).
const IMUNIZACAO_CARD_DEPENDENCIES = {
  bigNumbers: ["ano", "area", "uf", "mun"],
  publicos: ["ano", "area", "uf", "mun"],
  vacinas: ["ano", "area", "uf", "mun"],
  map: ["ano", "area"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

export type ImunizacaoCardKey = keyof typeof IMUNIZACAO_CARD_DEPENDENCIES;

export type ImunizacaoCardStates = Record<ImunizacaoCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda. Trocar o estado mantém o mapa.
 *
 * @example resolveImunizacaoCardStates({ failed: false, retrying: false, pending: { ...filters, uf: ["PE"] } }, filters).map // "ok"
 */
export const resolveImunizacaoCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): ImunizacaoCardStates =>
  resolveDependentCardStates(status, current, IMUNIZACAO_CARD_DEPENDENCIES);
