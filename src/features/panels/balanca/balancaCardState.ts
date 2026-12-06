import type { BalancaFilters } from "@/features/panels/balanca/balancaFilters";
import type { BalancaPanelData } from "@/features/panels/balanca/balancaPanel";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadBalancaPanel`. IMPORTANT: as séries mensais ignoram o mês; as anuais,
// o ano e o mês; o mapa só depende de ano e mês (vem a área da Sudene
// inteira, e o zoom dele troca a UF sem esmaecer).
const BALANCA_CARD_DEPENDENCIES = {
  numeros: ["ano", "mes", "area", "uf", "mun"],
  mapa: ["ano", "mes"],
  serieMensal: ["ano", "area", "uf", "mun"],
  serieAnual: ["area", "uf", "mun"],
} as const satisfies Record<string, readonly (keyof BalancaFilters)[]>;

export type BalancaCardKey = keyof typeof BALANCA_CARD_DEPENDENCIES;

export type BalancaCardStates = Record<BalancaCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda. Trocar o mês mantém as séries.
 *
 * @example resolveBalancaCardStates({ failed: false, retrying: false, pending: { ...filters, mes: 3 } }, filters).serieMensal // "ok"
 */
export const resolveBalancaCardStates = (
  status: PanelLoadRequest<BalancaFilters>,
  current: BalancaFilters,
): BalancaCardStates =>
  resolveDependentCardStates(status, current, BALANCA_CARD_DEPENDENCIES);

/**
 * Todos os cards no mesmo estado (o esqueleto do `loading.tsx`).
 *
 * @example allBalancaCards("loading").mapa // "loading"
 */
export const allBalancaCards = (state: PanelCardState): BalancaCardStates =>
  Object.fromEntries(
    Object.keys(BALANCA_CARD_DEPENDENCIES).map((card) => [card, state]),
  ) as BalancaCardStates;

/**
 * A série anual estourou o tempo (null na carga): só os cards anuais ficam
 * com o erro e "Tentar de novo". Esmaecido continua esmaecido.
 *
 * @example withMissingBalancaCards(states, { serieAnual: null }).serieAnual // "error"
 */
export const withMissingBalancaCards = (
  states: BalancaCardStates,
  data: Pick<BalancaPanelData, "serieAnual">,
): BalancaCardStates =>
  data.serieAnual === null && states.serieAnual === "ok"
    ? { ...states, serieAnual: "error" }
    : states;
