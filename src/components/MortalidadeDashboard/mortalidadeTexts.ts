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

// Título curto, como no IDH e no Perfil (revisão de conteúdo, Lucianna, 11/12).
export const MORTALIDADE_SAIBA_MAIS_TITLE = "Saiba mais";

// Texto da revisão de 11/12: o 1º parágrafo é o resumo e os outros dois vêm
// logo abaixo, sem "Ler mais" (`alwaysOpen` no MortalidadePageFrame).
export const MORTALIDADE_SAIBA_MAIS_SUMMARY =
  "A mortalidade infantil corresponde ao número de óbitos de crianças menores de um ano de idade, constituindo um dos principais indicadores das condições de saúde. Esse indicador é calculado a partir da relação entre o número de óbitos infantis e o número de nascidos vivos, permitindo acompanhar mudanças nas condições de vida da população, no acesso aos serviços de saúde e na atenção à gestante e à criança.";

export const MORTALIDADE_SAIBA_MAIS_PARAGRAPHS = [
  "Os dados sobre mortalidade infantil permitem analisar a distribuição dos óbitos infantis nos municípios e territórios, identificar diferenças entre localidades e acompanhar as mudanças ocorridas ao longo do tempo. Essas informações também permitem compreender como a mortalidade infantil se manifesta em diferentes contextos populacionais e territoriais.",
  "Ao examinar esses dados, é possível ampliar a compreensão sobre as condições de saúde da população e os fatores associados à sobrevivência infantil. Além disso, essas informações também são úteis para subsidiar pesquisas, diagnósticos territoriais e ações voltadas ao planejamento, monitoramento e aprimoramento das políticas públicas de saúde.",
] as const;
