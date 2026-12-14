// Textos do painel de cisternas, do Figma. Fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.
// Os ⓘ e o "Saiba mais" vêm do protótipo navegável (`cisContent`, `CI_INFO`,
// `BN_INFO`), como os textos dos painéis irmãos citam a sua fonte.

// Fallback da capa quando o Contentful não tem a entrada.
export const CISTERNAS_LEAD =
  "Veja quantas cisternas foram entregues no Nordeste, para que são usadas, como o total cresceu e em quais municípios estão.";

// Crédito da imagem baixada.
export const CISTERNAS_CARD_SOURCE = "Fonte: SESAN · Data Nordeste";

// Os quatro números são estoque acumulado até o ano, não entregas do ano: as
// frases dizem isso porque é a dúvida mais comum de quem lê o painel.
export const CISTERNAS_BIG_NUMBER_LABELS = {
  total: "Cisternas",
  abastecimento: "Abastecimento humano (1ª água)",
  producao: "Irrigação e dessedentação de animais (2ª água)",
  escolares: "Atividades escolares",
} as const;

// INTENTIONAL: os ⓘ dos números e dos cards são os da revisão, copiados como
// vieram (PDF "Texto base (i) painéis 2.0", 02/12/2026). O de "por categoria
// de uso" tem lista e fica em `CisternasUsoInfo.tsx`.
export const CISTERNAS_BIG_NUMBER_INFO = {
  total:
    "Número de cisternas entregues, uma das tecnologias sociais de acesso à água. Essas tecnologias são soluções simples, de baixo custo, criadas junto com as comunidades para garantir o armazenamento, o manejo e o uso sustentável da água em regiões onde ela é escassa ou mal distribuída, como no Semiárido brasileiro.",
  abastecimento:
    "Número de cisternas entregues destinadas ao abastecimento humano.",
  producao:
    "Número de cisternas entregues destinadas à irrigação, para a produção de alimentos, e à dessedentação de animais, isto é, ao fornecimento de água para os animais beberem.",
  escolares:
    "Número de cisternas entregues destinadas às atividades escolares.",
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

export const CISTERNAS_CARD_INFO = {
  evolucao:
    "Número acumulado de cisternas entregues no recorte geográfico selecionado, considerando os dados de 2010 e do período de 2020 a 2025. Os valores correspondem ao total de cisternas entregues até cada ano de referência, permitindo acompanhar a ampliação da disponibilização dessas tecnologias sociais de acesso à água ao longo do tempo.",
  map: "Distribuição espacial do número de cisternas entregues por município, considerando o ano e o recorte geográfico selecionados.",
  municipios:
    "Número de cisternas entregues por município, distribuídas de acordo com a finalidade de uso da água armazenada: abastecimento humano, irrigação e dessedentação de animais e atividades escolares. Os municípios são ordenados do maior para o menor número total de cisternas entregues, considerando o ano e o recorte geográfico selecionados.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const CISTERNAS_VALUE_LABEL = "Cisternas";

export const CISTERNAS_SAIBA_MAIS_TITLE = "Saiba mais";

export const CISTERNAS_SAIBA_MAIS_SUMMARY =
  "As cisternas são soluções simples e de baixo custo para ampliar o acesso, o armazenamento e o uso sustentável da água, especialmente em regiões onde sua disponibilidade é limitada ou irregular, a exemplo do Semiárido brasileiro. Construída a partir da experiência das comunidades e adaptadas às características locais, essa iniciativa contribui para fortalecer a segurança hídrica e melhorar as condições de vida da população.";

export const CISTERNAS_SAIBA_MAIS_PARAGRAPHS = [
  "Entre essas tecnologias estão as cisternas, barragens subterrâneas, barreiros trincheira, microaçudes, microssistemas de abastecimento de água, sistemas de tratamento e reuso de água cinza e sistema pluvial multiuso. Cada uma delas atende a necessidades específicas, podendo ser utilizada para o consumo humano, a produção de alimentos, a criação de animais ou atividades desenvolvidas em escolas, comunidades e unidades produtivas",
  "Além de ampliar a disponibilidade de água, essas tecnologias ajudam a reduzir os impactos dos períodos de estiagem, caracterizados pela redução significativa das chuvas. Sua utilização favorece a permanência das famílias em seus territórios, fortalece a segurança alimentar e contribui para o desenvolvimento de atividades produtivas, como agricultura, pecuária, indústria, comércio e prestação de serviços.",
  "O acompanhamento dessas iniciativas permite compreender a expansão do acesso à água nos territórios e sua contribuição para o fortalecimento da segurança alimentar, da produção rural e da permanência das famílias no campo. Os dados apresentados no painel evidenciam a distribuição territorial das tecnologias sociais, sua evolução ao longo do tempo e as diferentes categorias de uso.",
  "Na interpretação dos dados, é importante considerar que os quantitativos apresentados se referem às cisternas entregues pelo Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome (MDS). No caso das tecnologias destinadas ao abastecimento humano, os valores também incluem entregas realizadas por instituições parceiras.",
] as const;

export const CISTERNAS_DATA_SOURCE =
  "Fonte dos dados: Secretaria Nacional de Segurança Alimentar e Nutricional (SESAN).";
