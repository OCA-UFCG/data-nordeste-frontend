import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const RECORTE = ["area", "uf", "mun", "ano"] as const;

// De quais filtros o dado de cada card depende (as consultas de
// `loadCisternasPanel`). Como no PIB, o mapa usa os municípios da área
// inteira e ignora Estado e Município.
const CISTERNAS_CARD_DEPENDENCIES = {
  bigNumbers: RECORTE,
  evolucao: RECORTE,
  map: ["area", "ano"],
  uso: RECORTE,
  municipios: RECORTE,
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type CisternasCardKey = keyof typeof CISTERNAS_CARD_DEPENDENCIES;

export type CisternasCardStates = Record<CisternasCardKey, PanelCardState>;

/**
 * Estado de cada card do painel de cisternas enquanto um filtro carrega: só o
 * card cujo dado muda fica esmaecido.
 *
 * @example resolveCisternasCardStates({ failed: false, retrying: false, pending: { ...filters, uf: ["CE"] } }, filters).map // "ok"
 */
export const resolveCisternasCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): CisternasCardStates =>
  resolveDependentCardStates(status, current, CISTERNAS_CARD_DEPENDENCIES);
