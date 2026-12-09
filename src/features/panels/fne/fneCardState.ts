import type { FneFilters } from "@/features/panels/fne/fneFilters";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

const RECORTE = ["ano", "semiarido", "bioma", "uf", "muns"] as const;

// De quais filtros o dado de cada card depende (a aba não entra: as duas
// métricas vêm na mesma carga). O mapa não usa Estado nem Município
// (`loadMapa`): escolher um lugar não o esmaece.
const FNE_CARD_DEPENDENCIES = {
  total: RECORTE,
  ranking: RECORTE,
  mapa: ["ano", "semiarido", "bioma"],
  setores: RECORTE,
  portes: RECORTE,
  estados: RECORTE,
  semiarido: RECORTE,
  portesPopulacionais: RECORTE,
  tipologias: RECORTE,
  rides: RECORTE,
} as const satisfies Record<string, readonly (keyof FneFilters)[]>;

export type FneCard = keyof typeof FNE_CARD_DEPENDENCIES;

export type FneCardStates = Record<FneCard, PanelCardState>;

/**
 * Estado de cada card do FNE enquanto um filtro carrega (só esmaece o que
 * muda) ou depois de uma consulta falhada.
 *
 * @example resolveFneCardStates({ failed: false, retrying: false, pending: { ...filters, uf: "PE" } }, filters).mapa // "ok"
 */
export const resolveFneCardStates = (
  status: PanelLoadRequest<FneFilters>,
  current: FneFilters,
): FneCardStates =>
  resolveDependentCardStates(status, current, FNE_CARD_DEPENDENCIES);

/** Todos os cards no mesmo estado (o esqueleto do `loading.tsx`). */
export const allFneCards = (state: PanelCardState): FneCardStates =>
  Object.fromEntries(
    Object.keys(FNE_CARD_DEPENDENCIES).map((card) => [card, state]),
  ) as FneCardStates;
