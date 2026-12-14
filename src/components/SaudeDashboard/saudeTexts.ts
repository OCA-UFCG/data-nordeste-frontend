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

// Textos do ⓘ, do texto-base dos ⓘ dos painéis 2.0 (revisão de conteúdo);
// os três vêm do documento de feedback dos painéis (12/2026, aba
// Estabelecimento de saúde), palavra por palavra.
export const SAUDE_CARD_INFO = {
  evolucao:
    "Quantidade total de estabelecimentos de saúde por ano, de acordo com a área de interesse selecionada, considerando os dados de 2010 e do período de 2020 a 2025.",
  tipos:
    "Distribuição dos estabelecimentos de saúde por tipo, conforme a classificação do Cadastro Nacional de Estabelecimentos de Saúde (CNES), considerando o ano e o recorte geográfico selecionados. As categorias são ordenadas do maior para o menor número de estabelecimentos.",
  map: "O mapa apresenta a distribuição espacial dos estabelecimentos de saúde registrados no Cadastro Nacional de Estabelecimentos de Saúde (CNES) por município.",
} as const;

// ⓘ dos quatro números de destaque, na ordem do `SaudeResumo`. Hospitais e
// UBS vêm do documento de feedback dos painéis (12/2026).
export const SAUDE_BIG_NUMBER_INFO = {
  total:
    "São locais físicos destinados à prestação de serviços relacionados à saúde humana, abrangendo ações de prevenção, diagnóstico, tratamento, reabilitação e promoção da saúde.",
  hospitais:
    "Estabelecimentos de saúde que oferecem serviços de internação, classificados no Cadastro Nacional de Estabelecimentos de Saúde (CNES) como hospitais gerais ou especializados. Os hospitais gerais prestam assistência em diferentes especialidades médicas, enquanto os hospitais especializados concentram o atendimento em determinada especialidade ou área da saúde.",
  ubs: "Estabelecimentos classificados no Cadastro Nacional de Estabelecimentos de Saúde (CNES) como Centro de Saúde/Unidade Básica, destinados à prestação de serviços de atenção primária à saúde. Esses estabelecimentos de saúde oferecem atendimento médico, podendo incluir assistência odontológica e atendimento por outros profissionais de saúde, com ações de promoção da saúde, prevenção de doenças e acompanhamento da população.",
  postos:
    "Unidade pública que presta assistência por profissional de nível médio, com presença intermitente ou não do médico. É exclusivo da rede pública e tem estrutura mais simples que a UBS, que conta com médico permanente.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const SAUDE_VALUE_LABEL = "Estabelecimentos";

// Feedback dos painéis (12/2026, aba Estabelecimento de saúde, ajustes gerais
// 1 e 7): título curto e o texto novo em três parágrafos, sempre aberto.
export const SAUDE_SAIBA_MAIS_TITLE = "Saiba mais";

export const SAUDE_SAIBA_MAIS_SUMMARY =
  "Os estabelecimentos de saúde são os locais onde a população tem acesso a serviços voltados à prevenção de doenças, diagnóstico, tratamento, reabilitação e promoção da saúde. Juntos, esses estabelecimentos formam a rede de atenção à saúde, que é responsável pela oferta de atendimento médico à população em diferentes níveis de complexidade.";

export const SAUDE_SAIBA_MAIS_PARAGRAPHS = [
  "Essa rede é composta por diferentes tipos de unidades, como hospitais, unidades básicas de saúde (UBS), postos de saúde, clínicas e centros especializados. Cada estabelecimento desempenha funções específicas, que vão desde o acompanhamento contínuo da população e ações preventivas até atendimentos especializados e hospitalares.",
  "Os dados sobre esses estabelecimentos possibilitam examinar a distribuição da infraestrutura de saúde nos municípios e territórios, identificar a diversidade de serviços disponíveis e compreender as condições de acesso da população aos serviços de saúde. Essas informações contribuem para avaliar a capacidade instalada dos territórios, identificar áreas com maior concentração ou escassez de serviços e subsidiar a construção de políticas públicas voltadas ao fortalecimento do sistema de saúde.",
] as const;
