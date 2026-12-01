// Textos do painel da população quilombola, do protótipo (`INFO` e a capa da
// seção `quilombola`). Fora dos componentes para a página (servidor) e o
// painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const QUILOMBOLA_LEAD =
  "Veja quantas pessoas se autodeclaram quilombolas no Nordeste, onde vivem e como se distribuem por sexo, idade e território.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const QUILOMBOLA_CARD_SOURCE = "Fonte: IBGE, Censo 2022 · Data Nordeste";

export const QUILOMBOLA_CARD_TITLES = {
  bigNumber: "População quilombola",
  municipios: "População por município",
  map: "Porcentagem sobre a população geral",
  percentual: "Municípios com maior porcentagem (%)",
  territorio: "Residência em território quilombola",
} as const;

export const QUILOMBOLA_CARD_INFO = {
  bigNumber:
    "Pessoas que se autodeclaram quilombolas no recorte selecionado, segundo o Censo 2022.",
  map: "Participação das pessoas quilombolas na população total de cada município, em cinco classes. Clique em um estado para usá-lo como filtro do painel.",
  piramide:
    "Pessoas quilombolas por faixa etária de 10 anos, separadas por sexo. Passe o mouse ou toque em uma faixa para ver os valores.",
  percentual:
    "Municípios em que as pessoas quilombolas têm a maior participação na população total.",
  territorio:
    "Pessoas quilombolas que vivem dentro e fora de territórios quilombolas oficialmente delimitados.",
} as const;

// Subtítulo do ranking de percentual, fixo no protótipo.
export const QUILOMBOLA_PERCENTUAL_SUBTITLE =
  "Quilombolas sobre a população do município";

// Rótulos do número no tooltip dos gráficos e do mapa.
export const QUILOMBOLA_VALUE_LABEL = "Pessoas quilombolas";
export const QUILOMBOLA_SHARE_LABEL = "Participação na população";

export const QUILOMBOLA_SAIBA_MAIS_TITLE =
  "Saiba mais sobre a população quilombola";

export const QUILOMBOLA_SAIBA_MAIS_SUMMARY =
  "A população quilombola reúne as pessoas que se reconhecem como quilombolas, pertencentes a comunidades remanescentes de quilombos, com identidade étnica própria, trajetória histórica comum e relações territoriais específicas. No IBGE, a identificação é feita por autodeclaração.";

export const QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS = [
  "Com essas informações, é possível analisar a distribuição da população quilombola nos territórios, identificar características de idade e sexo e acompanhar a presença dessa população dentro e fora dos territórios quilombolas.",
  "Os dados apoiam pesquisas, diagnósticos territoriais, políticas públicas e ações voltadas à promoção dos direitos e ao fortalecimento das comunidades quilombolas.",
] as const;
