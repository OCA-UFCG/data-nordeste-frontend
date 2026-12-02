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
// INTENTIONAL: textos da revisão copiados como vieram (PDF "Texto base (i)
// painéis 2.0", 02/12/2026).
export const IMUNIZACAO_INFO = {
  doses:
    "Total de doses de todas as vacinas aplicadas no ano selecionado, contabilizadas pelo município de residência de quem as recebeu. Uma mesma pessoa pode receber várias doses e, assim, contribuir mais de uma vez para o total.",
  populacao:
    "Soma do número de pessoas que cada vacina deveria alcançar no território e no ano selecionados. Uma mesma pessoa, por exemplo, pode fazer parte do público-alvo de várias vacinas e contribuir mais de uma vez para o total.",
  publicos:
    "Comparação entre o total de doses aplicadas e a população-alvo prevista, somados para as vacinas de cada grupo do calendário vacinal. A categoria Multifaixa etária reúne vacinas indicadas para mais de uma faixa de idade. Uma mesma pessoa pode receber várias doses e integrar o público-alvo de mais de uma vacina.",
  mapa: "A cobertura vacinal é a taxa calculada dividindo o total de doses aplicadas pela soma dos públicos-alvo de todas as vacinas incluídas no painel. Cada dose é contabilizada no município onde a pessoa vacinada mora, mesmo quando foi aplicada em outro município. Como a população-alvo é estimada, a taxa pode ultrapassar 100% quando o número de doses aplicadas supera essa estimativa.",
  vacinas:
    "Taxa de cobertura de cada vacina, calculada dividindo o número de doses aplicadas pelo público-alvo correspondente. O painel mostra a meta do Ministério da Saúde para cada vacina, quando disponível. A linha tracejada marca 100%, referência em que o número de doses aplicadas iguala o tamanho do público-alvo.",
} as const;

export const IMUNIZACAO_SAIBA_MAIS_TITLE = "Saiba mais sobre imunização";

export const IMUNIZACAO_SAIBA_MAIS_SUMMARY =
  "A imunização é o processo de proteção do organismo contra doenças, principalmente por meio da vacinação, uma das principais políticas públicas de prevenção em saúde.";

export const IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS = [
  "Por meio da vacinação, é possível reduzir a circulação de agentes causadores de doenças, proteger indivíduos e contribuir para a proteção coletiva da população.",
  "Um dos principais indicadores para acompanhar esse processo é a taxa de cobertura vacinal: a proporção de doses aplicadas em relação ao público-alvo definido para cada imunizante.",
  "Os dados de cobertura vacinal permitem identificar municípios e vacinas abaixo da meta e direcionar ações de vacinação.",
] as const;
