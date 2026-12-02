import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de cisternas: a entrada "panels" `cisternas`,
 * a mesma da página do Power BI (`/data-panel/cisternas`). Sem ela, a página
 * usa os textos padrão e some só a seção de relacionados.
 *
 * @example await loadCisternasPanelContent()
 */
export const loadCisternasPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("cisternas");
