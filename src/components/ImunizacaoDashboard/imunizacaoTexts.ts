// Textos do painel de imunização (Figma "Imunização · desktop" e a entrada
// "imunizacao" do Contentful). Ficam fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde ("Painel de Saúde").
export const IMUNIZACAO_MACROTHEME = "Saúde";

// Entrada "panels" do Contentful com os textos (a do Power BI que este substitui).
export const IMUNIZACAO_PANEL_ID = "imunizacao";

export const IMUNIZACAO_TITLE = "Imunização";

// Fallback da capa: o texto de abertura do Figma.
export const IMUNIZACAO_LEAD =
  "Veja quantas doses de vacina foram aplicadas, qual é a população-alvo e como a cobertura vacinal varia por município e por imunobiológico.";

export const IMUNIZACAO_CARD_TITLES = {
  doses: "Quantidade de doses aplicadas",
  populacao: "População-alvo",
  publicos: "Meta e doses por público-alvo",
  mapa: "Cobertura vacinal",
  vacinas: "Cobertura por imunobiológico",
} as const;

// Fonte da imagem baixada. INTENTIONAL: a página não repete a linha "Fonte dos
// dados" acima do botão do catálogo, que o Figma tem (pedido da equipe para os
// painéis novos, 30/11/2026).
export const IMUNIZACAO_SOURCE =
  "Fonte: Ministério da Saúde, Programa Nacional de Imunizações · Data Nordeste";

export const IMUNIZACAO_MAP_LABEL = "Mapa da cobertura vacinal por município";

export const IMUNIZACAO_POSTER_SUBTITLE =
  "Municípios por cobertura vacinal (todas as vacinas)";

// Nota abaixo da legenda do mapa (camada "Nota" do Figma).
export const IMUNIZACAO_MAP_NOTE =
  "Cobertura acima de 100% é possível: o público-alvo é estimado e há quem se vacine fora do município onde mora.";

// Textos dos ⓘ. IMPORTANT: doses e público-alvo somam todas as vacinas; uma
// criança toma várias doses e entra no público-alvo de várias vacinas, então
// os números não são pessoas.
export const IMUNIZACAO_INFO = {
  doses:
    "Soma das doses aplicadas de todas as vacinas no ano, por município de residência. Doses não são pessoas: a mesma pessoa toma várias.",
  populacao:
    "Soma do público-alvo de todas as vacinas: a população que cada vacina deveria alcançar no ano. A mesma criança entra no público-alvo de várias vacinas.",
  publicos:
    "Doses aplicadas e meta (população-alvo) de cada grupo de idade do calendário vacinal, somando as vacinas do grupo.",
  mapa: "Doses aplicadas ÷ público-alvo, somando todas as vacinas, por município de residência.",
  vacinas:
    "Cobertura de cada vacina (doses aplicadas ÷ público-alvo) e a meta do Ministério da Saúde. A linha tracejada marca 100%.",
} as const;

export const IMUNIZACAO_SAIBA_MAIS_TITLE = "Saiba mais sobre imunização";

export const IMUNIZACAO_SAIBA_MAIS_SUMMARY =
  "A imunização é o processo de proteção do organismo contra doenças, principalmente por meio da vacinação, uma das principais políticas públicas de prevenção em saúde.";

export const IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS = [
  "Por meio da vacinação, é possível reduzir a circulação de agentes causadores de doenças, proteger indivíduos e contribuir para a proteção coletiva da população.",
  "Um dos principais indicadores para acompanhar esse processo é a taxa de cobertura vacinal: a proporção de doses aplicadas em relação ao público-alvo definido para cada imunizante.",
  "Os dados de cobertura vacinal permitem identificar municípios e vacinas abaixo da meta e direcionar ações de vacinação.",
] as const;
