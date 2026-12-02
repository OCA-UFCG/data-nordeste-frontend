import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de mortalidade infantil: a entrada "panels"
 * `mortalidade`, o id que o protótipo usa (`/data-panel/mortalidade`). Sem
 * ela, a página usa os textos padrão e some só a seção de relacionados.
 *
 * @example await loadMortalidadePanelContent()
 */
export const loadMortalidadePanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("mortalidade");
