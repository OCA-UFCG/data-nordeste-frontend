// Textos do painel de estabelecimentos de saúde, do protótipo (`SA_INFO` e
// `saudeContent`). Fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const SAUDE_LEAD =
  "Veja quantos hospitais, unidades básicas, postos e outros estabelecimentos de saúde existem no Nordeste, onde estão e como esse número mudou ao longo dos anos.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const SAUDE_CARD_SOURCE = "Fonte: CNES · Data Nordeste";

export const SAUDE_CARD_TITLES = {
  evolucao: "Dinâmica temporal do número de estabelecimentos de saúde",
  map: "Estabelecimentos de saúde por município",
  tipos: "Distribuição por tipo de estabelecimento de saúde",
} as const;

// Textos do ⓘ, do texto-base dos ⓘ dos painéis 2.0 (revisão de conteúdo).
export const SAUDE_CARD_INFO = {
  evolucao:
    "Quantidade total de estabelecimentos de saúde por ano, de acordo com a área de interesse selecionada, no período de 2010 a 2025.",
  tipos:
    "Quantidade de estabelecimentos de saúde por tipo, de acordo com o ano e área de interesse selecionados. Os tipos seguem a classificação do CNES.",
  map: "Cada município é representado pela cor correspondente à sua faixa de quantidade de estabelecimentos de saúde.",
} as const;

// ⓘ dos quatro números de destaque, na ordem do `SaudeResumo`.
export const SAUDE_BIG_NUMBER_INFO = {
  total:
    "São locais físicos destinados à prestação de serviços relacionados à saúde humana, abrangendo ações de prevenção, diagnóstico, tratamento, reabilitação e promoção da saúde.",
  hospitais:
    "Estabelecimentos de saúde com internação, classificados no CNES como Hospital Geral (especialidades básicas, com SADT de média complexidade) ou Hospital Especializado (uma única especialidade ou área).",
  ubs: 'Estabelecimentos do tipo "Centro de Saúde/Unidade Básica" do CNES, que oferecem atenção básica e integral à população, com médico permanente, podendo incluir assistência odontológica e de outros profissionais de nível superior.',
  postos:
    "Unidade pública que presta assistência por profissional de nível médio, com presença intermitente ou não do médico. É exclusivo da rede pública e tem estrutura mais simples que a UBS, que conta com médico permanente.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const SAUDE_VALUE_LABEL = "Estabelecimentos";

export const SAUDE_SAIBA_MAIS_TITLE =
  "Saiba mais sobre os estabelecimentos de saúde";

export const SAUDE_SAIBA_MAIS_SUMMARY =
  "O Cadastro Nacional de Estabelecimentos de Saúde (CNES) reúne informações sobre os locais que prestam serviços de saúde no país, públicos e privados.";

export const SAUDE_SAIBA_MAIS_PARAGRAPHS = [
  "A análise permite comparar tipos de estabelecimento, estados e municípios e acompanhar a mudança ao longo dos anos.",
  "As informações ajudam a planejar a rede de atendimento e a direcionar políticas públicas de saúde.",
] as const;
