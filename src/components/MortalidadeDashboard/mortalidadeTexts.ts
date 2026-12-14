// Textos do painel de mortalidade infantil, do Figma (Mortalidade infantil ·
// desktop) e do protótipo (`MI_INFO`, `mortalContent`). Fora dos componentes
// para a página (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const MORTALIDADE_LEAD =
  "Acompanhe os nascimentos, os óbitos de crianças com menos de 1 ano e a taxa de mortalidade infantil no Nordeste, por estado, por município e ao longo dos anos.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const MORTALIDADE_CARD_SOURCE = "Fonte: DATASUS · Data Nordeste";

export const MORTALIDADE_CARD_TITLES = {
  serie: "Dinâmica temporal da taxa de mortalidade infantil",
  map: "Taxa de mortalidade infantil por município",
  estados: "Óbitos infantis por estado",
  ranking: "5 municípios com maiores taxas de mortalidade infantil",
} as const;

// Os textos dos ⓘ, com negrito, ficam em mortalidadeInfo.tsx.

// Unidade da taxa nos subtítulos dos cards.
export const MORTALIDADE_TAXA_UNIT = "óbitos por 1.000 nascidos vivos";

// Rótulos do número no tooltip dos gráficos e do mapa. A taxa usa o nome do
// indicador, pedido da revisão de conteúdo (Lucianna, 11/12).
export const MORTALIDADE_VALUE_LABELS = {
  taxa: "Taxa de mortalidade infantil",
  obitos: "Óbitos infantis",
} as const;

export const MORTALIDADE_SAIBA_MAIS_TITLE =
  "Saiba mais sobre a mortalidade infantil";

export const MORTALIDADE_SAIBA_MAIS_SUMMARY =
  "A taxa de mortalidade infantil é o número de óbitos de crianças com menos de 1 ano para cada mil nascidos vivos.";

export const MORTALIDADE_SAIBA_MAIS_PARAGRAPHS = [
  "A análise permite comparar estados e municípios e acompanhar a taxa ao longo dos anos.",
  "As informações ajudam a planejar o pré-natal, a atenção ao parto e o cuidado com os recém-nascidos.",
] as const;
