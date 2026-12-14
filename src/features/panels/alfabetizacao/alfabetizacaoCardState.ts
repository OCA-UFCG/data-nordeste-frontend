import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadAlfabetizacaoPanel`. O ano só muda no painel indígena (2010 e 2022).
// IMPORTANT: o mapa só depende da área e do ano (o recorte e a taxa de cada
// estado no hover); os municípios vêm todos, e o zoom dele troca a UF sem
// esmaecer (como no perfil e no PIB). Os estados não seguem Estado nem
// Município: o card compara os estados da área (feedback dos painéis,
// 12/2026). A série histórica tem todos os censos: não segue o ano.
const ALFABETIZACAO_CARD_DEPENDENCIES = {
  bigNumbers: ["ano", "area", "uf", "mun"],
  comparativo: ["ano", "area", "uf", "mun"],
  serie: ["area", "uf", "mun"],
  map: ["ano", "area"],
  estados: ["ano", "area"],
  faixas: ["ano", "area", "uf", "mun"],
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

export type AlfabetizacaoCardKey = keyof typeof ALFABETIZACAO_CARD_DEPENDENCIES;

export type AlfabetizacaoCardStates = Record<
  AlfabetizacaoCardKey,
  PanelCardState
>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda. Trocar o estado ou o município mantém a taxa por estado e o mapa.
 *
 * @example resolveAlfabetizacaoCardStates({ failed: false, retrying: false, pending: { ...filters, mun: ["2611606"] } }, filters).estados // "ok"
 */
export const resolveAlfabetizacaoCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
  fixedStates = false,
): AlfabetizacaoCardStates =>
  resolveDependentCardStates(
    status,
    current,
    fixedStates
      ? { ...ALFABETIZACAO_CARD_DEPENDENCIES, estados: [] }
      : ALFABETIZACAO_CARD_DEPENDENCIES,
  );
