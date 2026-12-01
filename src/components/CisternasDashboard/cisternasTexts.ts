// Textos do painel de cisternas, do Figma. Fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const CISTERNAS_LEAD =
  "Veja quantas cisternas foram entregues no Nordeste, para que são usadas, como o total cresceu e em quais municípios estão.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const CISTERNAS_CARD_SOURCE = "Fonte: SESAN · Data Nordeste";

// Os quatro números são estoque acumulado até o ano, não entregas do ano: as
// frases dizem isso porque é a dúvida mais comum de quem lê o painel.
export const CISTERNAS_BIG_NUMBER_LABELS = {
  total: "Cisternas",
  abastecimento: "Abastecimento humano (1ª água)",
  producao: "Irrigação e dessedentação de animais (2ª água)",
  escolares: "Atividades escolares",
} as const;

export const CISTERNAS_BIG_NUMBER_INFO = {
  total:
    "Total de cisternas entregues até o ano escolhido, somando as três finalidades. É o número acumulado, não as entregas do ano.",
  abastecimento:
    "Cisternas de primeira água, para beber e cozinhar. O número é o total acumulado até o ano escolhido.",
  producao:
    "Cisternas de segunda água, para a produção de alimentos e a dessedentação de animais. O número é o total acumulado até o ano escolhido.",
  escolares:
    "Cisternas instaladas em escolas rurais. O número é o total acumulado até o ano escolhido.",
} as const;

// Rótulos das finalidades, na legenda da rosca e das barras por município.
export const CISTERNAS_USO_LABELS = {
  abastecimento: "Abastecimento humano",
  producao: "Irrigação e dessedentação de animais",
  escolares: "Atividades escolares",
} as const;

export const CISTERNAS_CARD_TITLES = {
  evolucao: "Dinâmica temporal do número acumulado de cisternas entregues",
  map: "Cisternas entregues",
  uso: "Cisternas entregues por categoria de uso",
  municipios: "Cisternas entregues por município",
} as const;

// Título do mapa abaixo de 700 px, como no Figma mobile.
export const CISTERNAS_CARD_MOBILE_TITLES = {
  map: "Quantidade de cisternas entregues",
} as const;

export const CISTERNAS_CARD_INFO = {
  evolucao:
    "Número acumulado de cisternas entregues em cada ano. Cada coluna mostra o total até aquele ano, não as entregas do ano.",
  uso: "Divisão do total acumulado de cisternas entre primeira água, segunda água e escolas.",
  map: "Cada município é colorido pelo total de cisternas entregues, em quatro faixas. Clicar em um estado filtra o painel para ele.",
  municipios:
    "Os municípios com mais cisternas no recorte, com o total dividido por finalidade. São valores acumulados até o ano escolhido.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const CISTERNAS_VALUE_LABEL = "Cisternas";

export const CISTERNAS_SAIBA_MAIS_TITLE = "Saiba mais sobre as cisternas";

export const CISTERNAS_SAIBA_MAIS_SUMMARY =
  "A cisterna é um reservatório que capta e armazena água da chuva. As de 1ª água atendem o consumo humano; as de 2ª água, a produção de alimentos e os animais.";

export const CISTERNAS_SAIBA_MAIS_PARAGRAPHS = [
  "A primeira água é a usada para beber e cozinhar; a segunda água serve à produção de alimentos e à dessedentação de animais; as cisternas escolares atendem às escolas rurais.",
  "Os dados ajudam a acompanhar o acesso à água na região semiárida e a planejar políticas públicas de segurança hídrica.",
] as const;
