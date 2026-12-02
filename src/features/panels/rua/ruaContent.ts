import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de população em situação de rua: a entrada
 * "panels" `populacaorua`, a mesma da página do Power BI
 * (`/data-panel/populacaorua`). Sem ela, a página usa os textos padrão e some
 * só a seção de relacionados.
 *
 * @example await loadRuaPanelContent()
 */
export const loadRuaPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("populacaorua");
