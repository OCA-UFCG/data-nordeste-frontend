import type { ImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadImportacaoPanel`. IMPORTANT: a aba Geral ignora a seção; a série
// anual ignora o ano; o mapa municipal só depende de ano e mês (vem a área da
// Sudene inteira, e o zoom dele troca a UF sem esmaecer).
const IMPORTACAO_CARD_DEPENDENCIES = {
  geralNumeros: ["ano", "mes", "area", "uf", "mun"],
  geralSerie: ["mes", "area", "uf", "mun"],
  geralMapa: ["ano", "mes"],
  geralRankings: ["ano", "mes", "area", "uf", "mun"],
  produtoNumeros: ["ano", "mes", "area", "uf", "mun", "secao"],
  produtoSerie: ["ano", "area", "uf", "mun", "secao"],
  produtoRankings: ["ano", "mes", "area", "uf", "mun", "secao"],
} as const satisfies Record<string, readonly (keyof ImportacaoFilters)[]>;

export type ImportacaoCardKey = keyof typeof IMPORTACAO_CARD_DEPENDENCIES;

export type ImportacaoCardStates = Record<ImportacaoCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo
 * dado muda. Trocar a seção mantém a aba Geral.
 *
 * @example resolveImportacaoCardStates({ failed: false, retrying: false, pending: { ...filters, secao: "V" } }, filters).geralNumeros // "ok"
 */
export const resolveImportacaoCardStates = (
  status: PanelLoadRequest<ImportacaoFilters>,
  current: ImportacaoFilters,
): ImportacaoCardStates =>
  resolveDependentCardStates(status, current, IMPORTACAO_CARD_DEPENDENCIES);

/**
 * Todos os cards no mesmo estado (o esqueleto do `loading.tsx`).
 *
 * @example allImportacaoCards("loading").geralMapa // "loading"
 */
export const allImportacaoCards = (
  state: PanelCardState,
): ImportacaoCardStates =>
  Object.fromEntries(
    Object.keys(IMPORTACAO_CARD_DEPENDENCIES).map((card) => [card, state]),
  ) as ImportacaoCardStates;

/**
 * A série anual que estourou o tempo (null na carga) fica com o erro e
 * "Tentar de novo"; esmaecida continua esmaecida.
 *
 * @example withMissingImportacaoCards(states, { geral: { ...panel.geral, serieAnual: null } }).geralSerie // "error"
 */
export const withMissingImportacaoCards = (
  states: ImportacaoCardStates,
  data: Pick<ImportacaoPanelData, "geral">,
): ImportacaoCardStates =>
  data.geral.serieAnual === null && states.geralSerie === "ok"
    ? { ...states, geralSerie: "error" }
    : states;
