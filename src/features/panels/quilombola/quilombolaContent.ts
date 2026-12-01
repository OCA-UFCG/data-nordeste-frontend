import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel da população quilombola: a entrada "panels"
 * `demografia_quilombola`, a mesma da página do Power BI
 * (`/data-panel/demografia_quilombola`). Sem ela, a página usa os textos
 * padrão e some só a seção de relacionados.
 *
 * @example await loadQuilombolaPanelContent()
 */
export const loadQuilombolaPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("demografia_quilombola");
