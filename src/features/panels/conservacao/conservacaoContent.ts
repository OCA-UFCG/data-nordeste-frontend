import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

/**
 * Textos do Contentful do painel de Unidades de Conservação: a entrada
 * "panels" `unidades_conservacao`, a mesma da página do Power BI
 * (`/data-panel/unidades_conservacao`). Daqui saem só a data e os
 * relacionados: a capa usa sempre o `CONSERVACAO_LEAD` (decisão de
 * 02/12/2026). Sem a entrada, some só a seção de relacionados.
 *
 * @example await loadConservacaoPanelContent()
 */
export const loadConservacaoPanelContent = (): Promise<PanelContent | null> =>
  loadDemoPanelContent("unidades_conservacao");
