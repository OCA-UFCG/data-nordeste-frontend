import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import {
  type PanelCardState,
  type PanelLoadRequest,
  resolveDependentCardStates,
} from "@/features/panels/panelCardState";

// De quais filtros o dado de cada card depende, pelas consultas de
// `loadExportacaoPanel`. IMPORTANT: a aba Geral ignora a seção (como no
// Power BI); a série anual ignora o ano; estados e fatia não recortam pelo
// município; o mapa municipal só depende de ano, mês e seção (vem a área da
// Sudene inteira, e o zoom dele troca a UF sem esmaecer).
const EXPORTACAO_CARD_DEPENDENCIES = {
  geralNumeros: ["ano", "mes", "area", "uf", "mun"],
  geralMundo: ["ano", "mes", "area", "uf", "mun"],
  geralSerie: ["mes", "area", "uf", "mun"],
  geralEstados: ["ano", "mes", "area", "uf"],
  geralSecoes: ["ano", "mes", "area", "uf", "mun"],
  produtoNumeros: ["ano", "mes", "area", "uf", "mun", "secao"],
  produtoSerie: ["ano", "area", "uf", "mun", "secao"],
  produtoRankings: ["ano", "mes", "area", "uf", "mun", "secao"],
  mercadoMapa: ["ano", "mes", "secao"],
  mercadoFatia: ["mes", "area", "secao"],
  mercadoDestinos: ["ano", "mes", "area", "uf", "mun", "secao"],
} as const satisfies Record<string, readonly (keyof ExportacaoFilters)[]>;

export type ExportacaoCardKey = keyof typeof EXPORTACAO_CARD_DEPENDENCIES;

export type ExportacaoCardStates = Record<ExportacaoCardKey, PanelCardState>;

/**
 * Estado de cada card enquanto um filtro carrega: só esmaece o card cujo dado
 * muda. Trocar a seção mantém a aba Geral; trocar o ano mantém a série anual.
 *
 * @example resolveExportacaoCardStates({ failed: false, retrying: false, pending: { ...filters, secao: "V" } }, filters).geralNumeros // "ok"
 */
export const resolveExportacaoCardStates = (
  status: PanelLoadRequest<ExportacaoFilters>,
  current: ExportacaoFilters,
): ExportacaoCardStates =>
  resolveDependentCardStates(status, current, EXPORTACAO_CARD_DEPENDENCIES);

/**
 * Todos os cards no mesmo estado (o esqueleto do `loading.tsx`).
 *
 * @example allExportacaoCards("loading").mercadoMapa // "loading"
 */
export const allExportacaoCards = (
  state: PanelCardState,
): ExportacaoCardStates =>
  Object.fromEntries(
    Object.keys(EXPORTACAO_CARD_DEPENDENCIES).map((card) => [card, state]),
  ) as ExportacaoCardStates;

/**
 * Card cuja consulta estourou o tempo (dado `null` na carga) fica com o erro
 * e "Tentar de novo", mesmo com o resto do painel em ordem. Esmaecido
 * (`stale`) continua esmaecido: um novo filtro já está a caminho.
 *
 * @example withMissingExportacaoCards(states, { ...panel, geral: { ...panel.geral, serieAnual: null } }).geralSerie // "error"
 */
export const withMissingExportacaoCards = (
  states: ExportacaoCardStates,
  data: Pick<ExportacaoPanelData, "geral" | "mercado">,
): ExportacaoCardStates => {
  const faltando = (card: ExportacaoCardKey, missing: boolean) =>
    missing && states[card] === "ok" ? "error" : states[card];

  return {
    ...states,
    geralSerie: faltando("geralSerie", data.geral.serieAnual === null),
    mercadoFatia: faltando("mercadoFatia", data.mercado.fatias === null),
  };
};
