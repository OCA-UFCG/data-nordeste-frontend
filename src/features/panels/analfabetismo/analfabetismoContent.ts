import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de analfabetismo: a entrada "panels"
 * `analfabetismo`, a mesma da página do Power BI (`/data-panel/analfabetismo`).
 * Sem ela, a página usa os textos padrão e some só a seção de relacionados.
 *
 * @example await loadAnalfabetismoPanelContent()
 */
export const loadAnalfabetismoPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("analfabetismo");
