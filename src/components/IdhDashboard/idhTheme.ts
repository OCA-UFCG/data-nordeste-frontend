// Fora do módulo "use client": a página server e o loading também usam.
export const IDH_TITLE = "Índice de Desenvolvimento Humano (IDH)";

// Fallback da capa: cópia do `abovePanelDescription` do Contentful.
export const IDH_LEAD =
  "No painel são exibidos indicadores relacionados ao Índice de Desenvolvimento Humano (IDH) para os estados que compõem as áreas de abrangência do Data Nordeste. Os dados disponíveis incluem o IDH, o IDH ajustado à desigualdade, o Índice de Gini, a renda per capita e o rendimento médio dos ocupados. Tais indicadores podem revelar desigualdades socioeconômicas, além de subsidiar estudos e políticas voltadas ao desenvolvimento humano, à redução das desigualdades e à melhoria das condições de renda e bem-estar da população.";

// Macrotema do painel quando o Contentful não responde (o selo da capa e os
// links de catálogo e de "Ver mais sobre o tema" dependem dele).
export const IDH_MACROTHEME = "Desenvolvimento Social";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
//
// IMPORTANT: precisa caber em 3 linhas de 13 px numa imagem de 320 px (big
// number; `CHART_IMAGE_TEXT.source` em features/panels/chartImage.ts), ou o
// final vira reticências (PR #521). Por isso as siglas; os nomes completos das
// instituições ficam no `PANEL_SOURCE` da página (IdhDashboard.tsx).
export const IDH_CARD_SOURCE =
  "Fonte: Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) · Data Nordeste";
