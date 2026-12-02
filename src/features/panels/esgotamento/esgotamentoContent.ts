import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de esgotamento sanitário: a entrada "panels"
 * `saneamento`, a mesma da página do Power BI (`/data-panel/saneamento`; só do
 * esgotamento, o lixo tem a entrada `lixo`). Sem ela, a página usa os textos
 * padrão e some só a seção de relacionados.
 *
 * @example await loadEsgotamentoPanelContent()
 */
export const loadEsgotamentoPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("saneamento");
