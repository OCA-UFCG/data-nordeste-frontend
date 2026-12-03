// Textos da casca do painel de Unidades de Conservação. "Saiba mais" do
// protótipo navegável (`ucContent()`). Fora dos componentes para a página
// (servidor) e o `loading.tsx` lerem a mesma redação.

// INTENTIONAL: texto da capa definido em 02/12/2026; a página o usa sempre,
// no lugar do `abovePanelDescription` do Contentful.
export const CONSERVACAO_LEAD =
  "O painel de Unidades de Conservação reúne informações sobre áreas protegidas destinadas à conservação da biodiversidade e dos recursos naturais nos territórios abrangidos pelo Data Nordeste. São disponibilizados dados sobre quantidade, área, categoria, esfera administrativa, grupo de manejo, instrumentos de gestão e distribuição territorial das unidades de conservação, além de informações detalhadas para cada unidade cadastrada. Tais conteúdos auxiliam na compreensão da dinâmica das áreas protegidas e subsidiam ações voltadas à conservação ambiental, à proteção da biodiversidade e ao desenvolvimento sustentável.";

// Enquanto a aba aberta não tem conteúdo (cada visão entra no seu PR).
export const CONSERVACAO_VISAO_EM_PREPARACAO =
  "Esta visão do painel está em preparação.";

export const CONSERVACAO_SAIBA_MAIS_TITLE =
  "Saiba mais sobre as Unidades de Conservação";

export const CONSERVACAO_SAIBA_MAIS_SUMMARY =
  "Unidades de Conservação são áreas protegidas por lei por causa de sua importância ambiental. Elas se dividem em dois grupos: Proteção Integral e Uso Sustentável.";

export const CONSERVACAO_SAIBA_MAIS_PARAGRAPHS = [
  "No grupo de Proteção Integral, a prioridade é preservar a natureza. No de Uso Sustentável, a conservação convive com o uso controlado dos recursos naturais.",
  "O painel mostra a área protegida, os planos de manejo e a ficha de cada unidade.",
] as const;
