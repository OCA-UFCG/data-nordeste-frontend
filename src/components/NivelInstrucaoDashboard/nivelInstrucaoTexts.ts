// Textos do painel de nível de instrução, do protótipo navegável
// (`renderNi`, `NI_TAB`, `BN_INFO` e `niContent`). Fora dos componentes para a
// página (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const NIVEL_INSTRUCAO_LEAD =
  "Veja até onde os adultos do Nordeste estudaram e como isso varia por sexo, município, idade e cor ou raça.";

// Fonte escrita nas imagens baixadas: o cartaz do menu ⋯ dos cards
// (NivelInstrucaoShell) e o do mapa (NivelMapCard).
export const NIVEL_INSTRUCAO_CARD_SOURCE = "Fonte: IBGE · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, em todas as abas, como
// no Figma (`68:6656`) e no protótipo (`renderNi`). INTENTIONAL: exceção à
// decisão do time de 30/11/2026 (painéis novos sem a linha), pedida em
// 09/12/2026 para seguir o Figma deste painel.
export const NIVEL_INSTRUCAO_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).";

// Rótulo do número no tooltip dos gráficos da aba Geral.
export const NIVEL_INSTRUCAO_VALUE_LABEL = "Adultos";

// Aba Geral (Figma `19429:209399`).
export const NIVEL_GERAL_CARD_TITLES = {
  niveis: "Adultos por nível de instrução",
  sexo: "Adultos por sexo e nível de instrução",
  municipios: "Adultos por município e nível de instrução",
} as const;

export const NIVEL_GERAL_CARD_INFO = {
  niveis: "Distribuição dos adultos pela etapa de ensino mais alta concluída.",
  sexo: "Número de homens e de mulheres em cada nível de instrução.",
  municipios:
    "Distribuição percentual dos adultos de cada município. A soma pode não dar 100% por arredondamento.",
} as const;

// Texto do centro da rosca, abaixo do total ("34,5 Mi / adultos").
export const NIVEL_DONUT_CENTER_LABEL = "adultos";

// Aba Ensino Superior (Figma `19429:209916`; `NI_TAB.superior`).
export const NIVEL_SUPERIOR_CARD_TITLES = {
  bigNumber: "Adultos com ensino superior completo",
  bigNumberPct: "Percentual de adultos com ensino superior completo",
  serie: "Série temporal do número de adultos com superior completo",
  map: "Percentual de adultos com ensino superior completo",
  corIdade: "Adultos com ensino superior completo por faixa etária e raça",
  areas: "Áreas de formação",
} as const;

// `bigNumber` e `bigNumberPct` são os `BN_INFO` 'bn-ni-sup' e 'bn-ni-supp'.
// WARNING: as áreas não somam o superior completo (Nordeste 2022: 4,78 mi
// contra 4,49 mi; conferido no gamma em 07/12/2026) por dois motivos: vêm de
// outra tabela do Censo (graduados por área, sem faixa etária) e a tabela de
// origem tem linhas repetidas e diferentes por município e área (Campestre
// (AL) 2022: "Saúde e bem-estar" em 6 linhas, uma de 19.110 para 316 adultos
// com superior completo). Avisado à equipe de dados em 07/12/2026; detalhes
// em AREA_VIEW. O ⓘ avisa sem prometer que os números estão certos.
export const NIVEL_SUPERIOR_CARD_INFO = {
  bigNumber: "Adultos com ensino superior completo.",
  bigNumberPct: "Participação desse grupo no total de adultos.",
  serie: "Número de adultos nos Censos de 2000, 2010 e 2022.",
  map: "Participação, em cada município, no total de adultos.",
  corIdade:
    "Para cada cor ou raça, como os adultos deste nível se dividem entre as faixas de idade. As barras de uma mesma cor somam 100%.",
  areas:
    "Número de adultos com ensino superior completo em cada área de formação, como estão na tabela do Censo por área de formação. Esses números podem não bater com o total de adultos com superior completo.",
} as const;

// Fim do subtítulo de cada card, depois do lugar e do ano.
export const NIVEL_SUPERIOR_SERIE_PERIOD = "2000, 2010 e 2022";
export const NIVEL_CORIDADE_SUBTITLE = "% de cada cor ou raça por idade";

// Rótulo do número no tooltip da série, das colunas e das áreas (`NI_TAB.lb`).
export const NIVEL_SUPERIOR_VALUE_LABEL =
  "Adultos com ensino superior completo";

export const NIVEL_INSTRUCAO_SAIBA_MAIS_TITLE =
  "Saiba mais sobre o nível de instrução";

export const NIVEL_INSTRUCAO_SAIBA_MAIS_SUMMARY =
  "O nível de instrução mostra a etapa de ensino mais alta que cada adulto concluiu.";

export const NIVEL_INSTRUCAO_SAIBA_MAIS_PARAGRAPHS = [
  "As informações ajudam a identificar territórios e grupos com menor escolaridade.",
  "Elas podem orientar investimentos em educação, alfabetização e qualificação profissional.",
] as const;
