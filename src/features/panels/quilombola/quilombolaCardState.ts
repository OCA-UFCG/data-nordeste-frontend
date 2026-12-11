import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const RECORTE = ["area", "uf", "mun", "ano"] as const;

// De quais filtros o dado de cada card depende (as consultas de
// `loadQuilombolaPanel`). Como no PIB, o mapa usa os municípios da área
// inteira e ignora Estado e Município. O "Ranking municipal" ignora o
// Município (feedback de 10/12/2026): escolher um município não o esmaece.
const QUILOMBOLA_CARD_DEPENDENCIES = {
  bigNumber: RECORTE,
  municipios: ["area", "uf", "ano"],
  map: ["area", "ano"],
  sexo: RECORTE,
  piramide: RECORTE,
  percentual: RECORTE,
  territorio: RECORTE,
} as const satisfies Record<string, readonly (keyof TerritorialFilters)[]>;

type QuilombolaCardKey = keyof typeof QUILOMBOLA_CARD_DEPENDENCIES;

export type QuilombolaCardStates = Record<QuilombolaCardKey, PanelCardState>;

/**
 * Estado de cada card do painel da população quilombola enquanto um filtro
 * carrega: só o card cujo dado muda fica esmaecido.
 *
 * @example resolveQuilombolaCardStates({ failed: false, retrying: false, pending: { ...filters, uf: ["MA"] } }, filters).map // "ok"
 */
export const resolveQuilombolaCardStates = (
  status: PanelLoadRequest<TerritorialFilters>,
  current: TerritorialFilters,
): QuilombolaCardStates =>
  resolveDependentCardStates(status, current, QUILOMBOLA_CARD_DEPENDENCIES);
