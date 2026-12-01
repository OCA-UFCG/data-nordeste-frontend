import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel do IDHM: a entrada "panels" `idhm`, a mesma
 * da página do Power BI (`/data-panel/idhm`). Sem ela, a página usa os textos
 * padrão e some só a seção de relacionados.
 *
 * @example await loadIdhmPanelContent()
 */
export const loadIdhmPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("idhm");
