// Textos do painel de cisternas, do Figma. Fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.
// Os ⓘ e o "Saiba mais" vêm do protótipo navegável (`cisContent`, `CI_INFO`,
// `BN_INFO`), como os textos dos painéis irmãos citam a sua fonte.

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

// INTENTIONAL: os ⓘ dos números e dos cards são os da revisão, copiados como
// vieram (PDF "Texto base (i) painéis 2.0", 02/12/2026). O de "por categoria
// de uso" tem lista e fica em `CisternasUsoInfo.tsx`.
export const CISTERNAS_BIG_NUMBER_INFO = {
  total:
    "Indica a quantidade de cisternas entregues, uma das tecnologias sociais de acesso à água. Essas tecnologias são soluções simples, de baixo custo, criadas junto com as comunidades para garantir o armazenamento, o manejo e o uso sustentável da água em regiões onde ela é escassa ou mal distribuída, como no Semiárido brasileiro.",
  abastecimento:
    "Indica a quantidade de tecnologias sociais de acesso à água destinadas ao abastecimento humano. Diferente dos demais indicadores, os valores englobam tanto as tecnologias entregues pelo MDS quanto as fornecidas por outros parceiros.",
  producao:
    "Indica a quantidade de tecnologias sociais de acesso à água destinadas à irrigação, para a produção de alimentos, e à dessedentação de animais, isto é, ao fornecimento de água para os animais beberem. Os valores correspondem às tecnologias entregues pelo Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome (MDS).",
  escolares:
    "Indica a quantidade de tecnologias sociais de acesso à água destinadas às atividades escolares, entregues pelo Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome (MDS).",
} as const;

// Rótulos das finalidades, na legenda da rosca e das barras por município.
export const CISTERNAS_USO_LABELS = {
  abastecimento: "Abastecimento humano",
  producao: "Irrigação e dessedentação de animais",
  escolares: "Atividades escolares",
} as const;

export const CISTERNAS_CARD_TITLES = {
  evolucao: "Dinâmica temporal do número acumulado de cisternas entregues",
  map: "Quantidade de cisternas entregues",
  uso: "Cisternas entregues por categoria de uso",
  municipios: "Cisternas entregues por município",
} as const;

export const CISTERNAS_CARD_INFO = {
  evolucao:
    "Mostra a variação do número acumulado de cisternas entregues ao longo dos anos.",
  map: "Mostra a quantidade de cisternas entregues em cada município. Cada município é representado pela cor correspondente à sua faixa de quantidade de cisternas entregues.",
  municipios:
    "Mostra a quantidade de cisternas entregues em cada município, distribuída conforme a categoria de uso da água armazenada.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const CISTERNAS_VALUE_LABEL = "Cisternas";

export const CISTERNAS_SAIBA_MAIS_TITLE = "Saiba mais sobre as cisternas";

export const CISTERNAS_SAIBA_MAIS_SUMMARY =
  "A cisterna é um reservatório que capta e armazena água da chuva. As de 1ª água atendem o consumo humano; as de 2ª água, a produção de alimentos e os animais.";

export const CISTERNAS_SAIBA_MAIS_PARAGRAPHS = [
  "O painel também traz as cisternas entregues a escolas.",
  "As informações ajudam a planejar o acesso à água no semiárido e a acompanhar as entregas por município.",
] as const;
