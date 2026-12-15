import {
  loadDemoPanelContent,
  type PanelContent,
} from "@/features/panels/panelContent";

// IMPORTANT: era "nivel_instrucao", que não existe no Contentful
// (`/data-panel/nivel_instrucao` dá 404 no gamma, 14/12/2026): a capa caía no
// texto padrão, sem "Atualizado em" e sem relacionados. A entrada do painel é
// `niveldeinstrucao`, a mesma do link do post do `/demo`.
const NIVEL_INSTRUCAO_ENTRY = "niveldeinstrucao";

/**
 * Textos do Contentful do painel de nível de instrução: a entrada "panels"
 * `niveldeinstrucao`, a mesma da página do Power BI
 * (`/data-panel/niveldeinstrucao`). Sem ela, a página usa os textos padrão e
 * some só a seção de relacionados.
 *
 * @example await loadNivelInstrucaoPanelContent()
 */
export const loadNivelInstrucaoPanelContent =
  (): Promise<PanelContent | null> =>
    loadDemoPanelContent(NIVEL_INSTRUCAO_ENTRY);
