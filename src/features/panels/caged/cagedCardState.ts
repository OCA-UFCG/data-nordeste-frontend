import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadCagedPanel`. IMPORTANT: as séries mensais cobrem o ano inteiro (trocar
// só o mês não as esmaece); os rankings dos estados não recortam pelo
// município. O mapa da Demografia traz a área da Sudene inteira (só ano e
// mês mudam os valores, como no mapa da Exportação). A aba não entra em
// nenhum: trocar de aba não consulta o banco.
export const CAGED_CARD_DEPENDENCIES = {
  geralNumeros: ["ano", "mes", "area", "uf", "mun"],
  geralEstados: ["ano", "mes", "area", "uf"],
  geralSerie: ["ano", "area", "uf", "mun"],
  setorSetores: ["ano", "mes", "area", "uf", "mun"],
  setorOcupacoes: ["ano", "mes", "area", "uf", "mun"],
  demografiaPerfil: ["ano", "mes", "area", "uf", "mun"],
  demografiaMapa: ["ano", "mes"],
} as const satisfies Record<string, readonly (keyof CagedFilters)[]>;

export type CagedCardKey = keyof typeof CAGED_CARD_DEPENDENCIES;

export type CagedCardStates = Record<CagedCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda.
 *
 * @example resolveCagedCardStates({ failed: false, retrying: false, pending: { ...filters, mes: 7 } }, filters).geralSerie // "ok"
 */
export const resolveCagedCardStates = (
  status: PanelLoadRequest<CagedFilters>,
  current: CagedFilters,
): CagedCardStates =>
  resolveDependentCardStates(status, current, CAGED_CARD_DEPENDENCIES);

/**
 * Todos os cards no mesmo estado (o esqueleto do `loading.tsx`).
 *
 * @example allCagedCards("loading").geralSerie // "loading"
 */
export const allCagedCards = (state: PanelCardState): CagedCardStates =>
  Object.fromEntries(
    Object.keys(CAGED_CARD_DEPENDENCIES).map((card) => [card, state]),
  ) as CagedCardStates;
