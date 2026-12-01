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

export const SAUDE_CARD_INFO = {
  evolucao:
    "Número de estabelecimentos de saúde cadastrados no CNES em cada ano.",
  tipos: "Número de estabelecimentos de saúde por tipo de unidade.",
  map: "Número de estabelecimentos de saúde em cada município.",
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
