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

// Visão geral. Títulos do Figma (desktop `22:2400`, mobile `22:2532`); ⓘ do
// protótipo navegável (`UC_INFO`).

// Fonte da imagem baixada de cada card.
export const CONSERVACAO_CARD_SOURCE = "Fonte: CNUC (2025) · Data Nordeste";

export const CONSERVACAO_BIG_NUMBER_LABELS = {
  total: "Número de Unidades de Conservação",
  area: "Área das Unidades de Conservação (ha)",
} as const;

// `mobile`: o título do Figma mobile, quando difere do desktop.
export const CONSERVACAO_CARD_TITLES = {
  acumulado: { title: "Acumulado das áreas de Unidades de Conservação" },
  maiores: {
    title: "Área por Unidades de Conservação (ha)",
    mobile: "Área das Unidades de Conservação (ha)",
  },
  plano: { title: "Existência de Plano de Manejo" },
  integral: {
    title: "Área por Grupo Proteção Integral (ha)",
    mobile: "Área (ha) por Grupo Proteção Integral",
  },
  sustentavel: {
    title: "Área por Grupo Uso Sustentável (ha)",
    mobile: "Área (ha) por Grupo Uso Sustentável",
  },
} as const;

export const CONSERVACAO_CARD_INFO = {
  total:
    "Quantidade de Unidades de Conservação cadastradas no recorte selecionado.",
  area: "Soma da área das Unidades de Conservação, em hectares.",
  acumulado: "Soma da área das Unidades de Conservação criadas até cada ano.",
  maiores:
    "Unidades de Conservação com as maiores áreas no recorte selecionado, em hectares.",
  plano: "Quantidade de Unidades de Conservação com e sem plano de manejo.",
  integral: "Área em hectares de cada categoria do grupo de Proteção Integral.",
  sustentavel:
    "Área em hectares de cada categoria do grupo de Uso Sustentável.",
} as const;

// Rótulos do número no balão dos gráficos.
export const CONSERVACAO_AREA_LABEL = "Área em hectares";
export const CONSERVACAO_ACUMULADO_LABEL = "Área acumulada";
export const CONSERVACAO_PLANO_LABEL = "Unidades de Conservação";

export const CONSERVACAO_PLANO_LABELS = {
  sim: "Sim",
  nao: "Não",
  semInfo: "Sem informação",
} as const;

// INTENTIONAL: o "Veja análise" entra sem texto (decisão de 02/12/2026).
export const CONSERVACAO_VEJA_ANALISE_EMPTY =
  "A análise deste painel ainda está em preparação.";
