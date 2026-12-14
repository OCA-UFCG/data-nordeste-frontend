// Textos do painel do IDHM, do protótipo (`ID_INFO`, `BN_INFO` e a capa da
// seção `idhm`). Fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const IDHM_LEAD =
  "Veja o IDHM do município, seus três componentes, a desigualdade de renda e como o índice mudou entre 1991 e 2010.";

// Fonte da imagem baixada. A linha "Fonte dos dados" da página é a
// `IDHM_SOURCE` (feedback dos painéis, 12/2026).
// INTENTIONAL: o protótipo diz só "IBGE". O IDHM é calculado pelo Atlas do
// Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) a partir dos Censos do
// IBGE.
export const IDHM_CARD_SOURCE =
  "Fonte: Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) · Data Nordeste";

export const IDHM_CARD_TITLES = {
  bigNumbers: "Indicadores do IDHM",

  // Feedback dos painéis (12/2026): era "Evolução do IDHM por década".
  serie: "Dinâmica temporal do IDHM",
  map: "IDHM",
} as const;

// Rótulo do número no tooltip do gráfico e do mapa.
export const IDHM_VALUE_LABEL = "IDHM";

// Feedback dos painéis (12/2026, aba IDHM, ajustes gerais 3): título curto e
// o texto novo em quatro parágrafos.
export const IDHM_SAIBA_MAIS_TITLE = "Saiba mais";

export const IDHM_SAIBA_MAIS_SUMMARY =
  "O Índice de Desenvolvimento Humano Municipal (IDHM) é um indicador utilizado para avaliar as condições de desenvolvimento dos municípios brasileiros a partir de três dimensões fundamentais da qualidade de vida: educação, longevidade e renda. Seus valores variam de 0 a 1, sendo que resultados mais elevados representam uma métrica para avaliar as melhores condições de desenvolvimento humano.";

export const IDHM_SAIBA_MAIS_PARAGRAPHS = [
  "Diferentemente de indicadores exclusivamente econômicos, o IDHM busca compreender o desenvolvimento de forma mais ampla, considerando tanto o acesso ao conhecimento quanto às condições de saúde e de renda da população. Por isso, é uma importante ferramenta para analisar diferenças entre municípios e acompanhar transformações sociais ao longo do tempo.",
  "O índice é composto por três dimensões complementares. O IDHM Educação, que considera a escolaridade da população adulta e o percurso educacional dos jovens; o IDHM Longevidade, que está relacionado à expectativa de vida ao nascer; e o IDHM Renda, que reflete as condições de renda da população. A combinação desses componentes permite uma visão mais macro das oportunidades e condições de vida existentes em cada território.",
  "A análise do IDHM pode ser complementada por indicadores como o Índice de Gini e a renda per capita. Portanto, enquanto o IDHM sintetiza diferentes aspectos do desenvolvimento humano, o Gini contribui para compreender como a renda está distribuída na população, e a renda per capita permite observar o nível médio dos recursos disponíveis nos municípios. Em conjunto, esses indicadores produzidos com a base de dados do Instituto Brasileiro de Geografia e Estatística (IBGE) ajudam a identificar as desigualdades, avanços e desafios relacionados ao desenvolvimento local, e propiciam o planejamento de políticas públicas voltadas à promoção da qualidade de vida e à redução das desigualdades nas localidades.",
] as const;
