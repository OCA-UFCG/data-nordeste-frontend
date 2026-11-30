import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de estabelecimentos de saúde: a entrada
 * "panels" `estabelecimentos`, a mesma da página do Power BI
 * (`/data-panel/estabelecimentos`; o protótipo cita
 * `estabelecimentos_de_saude`, que não existe). Sem ela, a página usa os
 * textos padrão e some só a seção de relacionados.
 *
 * @example await loadSaudePanelContent()
 */
export const loadSaudePanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("estabelecimentos");
