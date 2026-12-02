// Textos do painel do IDHM, do protótipo (`ID_INFO`, `BN_INFO` e a capa da
// seção `idhm`). Fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const IDHM_LEAD =
  "Veja o IDHM do município, seus três componentes, a desigualdade de renda e como o índice mudou entre 1991 e 2010.";

// Fonte da imagem baixada; a página não tem a linha "Fonte dos dados" (decisão
// da equipe de 30/11/2026 para os painéis novos).
// INTENTIONAL: o protótipo diz só "IBGE". O IDHM é calculado pelo Atlas do
// Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) a partir dos Censos do
// IBGE.
export const IDHM_CARD_SOURCE =
  "Fonte: Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) · Data Nordeste";

export const IDHM_CARD_TITLES = {
  bigNumbers: "Indicadores do IDHM",
  serie: "Evolução do IDHM por década",
  map: "IDHM",
} as const;

// Os demais ⓘ (números e série, com listas) ficam em `idhmInfo.tsx`.
export const IDHM_CARD_INFO = {
  map: "Cada município é representado pela cor correspondente ao seu nível de classificação, relacionado ao Índice de Desenvolvimento Humano Municipal. Clique em um município para filtrar os dados do painel.",
} as const;

// Rótulo do número no tooltip do gráfico e do mapa.
export const IDHM_VALUE_LABEL = "IDHM";

export const IDHM_SAIBA_MAIS_TITLE = "Saiba mais sobre o IDHM";

export const IDHM_SAIBA_MAIS_SUMMARY =
  "O IDHM reúne três dimensões do desenvolvimento humano: longevidade, educação e renda. Vai de 0 a 1: quanto mais perto de 1, maior o desenvolvimento.";

export const IDHM_SAIBA_MAIS_PARAGRAPHS = [
  "As faixas são: muito baixo (até 0,499), baixo (0,500 a 0,599), médio (0,600 a 0,699), alto (0,700 a 0,799) e muito alto (0,800 ou mais).",
  "O índice permite comparar municípios e acompanhar mudanças entre os Censos.",
] as const;
