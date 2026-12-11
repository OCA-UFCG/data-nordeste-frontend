// Textos do painel da população quilombola, do protótipo (`INFO` e a capa da
// seção `quilombola`). Fora dos componentes para a página (servidor) e o
// painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const QUILOMBOLA_LEAD =
  "Veja quantas pessoas se autodeclaram quilombolas no Nordeste, onde vivem e como se distribuem por sexo, idade e território.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const QUILOMBOLA_CARD_SOURCE = "Fonte: IBGE, Censo 2022 · Data Nordeste";

// Títulos do feedback dos painéis (10/12/2026): antes "População por
// município", "Porcentagem sobre a população geral" e "Municípios com maior
// proporção de população quilombola".
export const QUILOMBOLA_CARD_TITLES = {
  bigNumber: "População quilombola",
  municipios: "Ranking municipal",
  map: "Percentual da população quilombola",
  percentual: "Percentual da população quilombola por município",
  territorio: "Residência em território quilombola",
} as const;

// Textos do ⓘ: os do feedback dos painéis (10/12/2026) vão palavra por
// palavra, porque são a redação aprovada pela equipe de conteúdo.
export const QUILOMBOLA_CARD_INFO = {
  bigNumber:
    'A população quilombola é um grupo étnico-racial de caráter autodeclaratório, ou seja, depende da resposta dos entrevistados às perguntas "Você se considera quilombola?" e "Qual o nome da sua comunidade?", inseridas nos questionários do Censo Demográfico do Instituto Brasileiro de Geografia e Estatística (IBGE).',
  municipios: [
    "Número de pessoas quilombolas residentes em cada município do território selecionado, segundo o Censo Demográfico de 2022. Os municípios são ordenados do maior para o menor número de residentes quilombolas.",
    "Alguns municípios foram criados a partir do desmembramento de outros, o que explica a ausência de dados individualizados para esses municípios em censos demográficos anteriores à sua criação. Essas alterações territoriais devem ser consideradas na análise e na comparação dos dados populacionais ao longo do tempo.",
  ],
  map: "O mapa apresenta o percentual de pessoas quilombolas em relação à população residente total de cada território.",
  sexo: "Quantidade da população quilombola por sexo (mulher e homem), de acordo com a região selecionada.",
  piramide:
    "Distribuição da população quilombola por faixa etária e sexo no território e no ano selecionados. As faixas têm intervalos de 10 anos até os 79 anos. A última reúne pessoas de 80 anos ou mais. Passe o mouse ou toque em uma faixa para ver os percentuais de mulheres e de homens naquele grupo.",
  percentual:
    "O gráfico apresenta o ranking dos municípios de acordo com o percentual da população quilombola em relação à população residente total de cada município, com base na autodeclaração registrada no Censo Demográfico. Os municípios são ordenados do maior para o menor percentual.",
  territorio:
    "Percentual da população quilombola que reside em territórios quilombolas oficialmente delimitados e fora deles. Para o mapeamento, o Censo Demográfico adotou os limites dos territórios oficiais e identificou agrupamentos de domicílios ocupados por quilombolas, com base na autodefinição.",
} as const;

// Subtítulo do ranking de percentual, fixo no protótipo.
export const QUILOMBOLA_PERCENTUAL_SUBTITLE =
  "Quilombolas sobre a população do município";

// Rótulos do número no tooltip dos gráficos e do mapa. O do percentual era
// "Participação na população" (feedback dos painéis, 10/12/2026).
export const QUILOMBOLA_VALUE_LABEL = "Pessoas quilombolas";
export const QUILOMBOLA_SHARE_LABEL = "Percentual da população quilombola";

export const QUILOMBOLA_SAIBA_MAIS_TITLE =
  "Saiba mais sobre a população quilombola";

// Redação do painel publicado, devolvida no feedback dos painéis
// (10/12/2026); o resumo é o primeiro parágrafo, e o "Saiba mais" fica
// sempre aberto.
export const QUILOMBOLA_SAIBA_MAIS_SUMMARY =
  "A população quilombola corresponde ao conjunto de pessoas que se reconhecem como quilombolas, pertencentes a comunidades remanescentes de quilombos que possuem identidade étnica própria, trajetória histórica comum e relações territoriais específicas. De acordo com os critérios adotados pelo Instituto Brasileiro de Geografia e Estatística (IBGE), a identificação dessa população baseia-se na autodeclaração, permitindo retratar a diversidade das comunidades quilombolas presentes no Brasil e suas diferentes formas de organização social, cultural e territorial.";

export const QUILOMBOLA_SAIBA_MAIS_PARAGRAPHS = [
  "Por meio dessas informações, é possível analisar a distribuição da população quilombola nos territórios, identificar suas características demográficas relacionadas à idade e ao sexo e observar mudanças ocorridas ao longo do tempo. Os dados também permitem acompanhar a presença dessa população dentro e fora dos territórios quilombolas, contribuindo para uma compreensão mais ampla de sua distribuição territorial.",
  "O conhecimento desses dados amplia a compreensão sobre a diversidade étnica e cultural do país e sobre as características demográficas da população quilombola. Além disso, subsidia pesquisas, diagnósticos territoriais, formulação de políticas públicas e ações voltadas à promoção dos direitos e ao fortalecimento das comunidades quilombolas.",
] as const;
