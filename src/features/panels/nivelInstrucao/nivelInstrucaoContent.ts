import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de nível de instrução: a entrada "panels"
 * `nivel_instrucao`, a mesma da página do Power BI
 * (`/data-panel/nivel_instrucao`). Sem ela, a página usa os textos padrão e
 * some só a seção de relacionados.
 *
 * @example await loadNivelInstrucaoPanelContent()
 */
export const loadNivelInstrucaoPanelContent =
  (): Promise<PanelContent | null> => loadDemoPanelContent("nivel_instrucao");
