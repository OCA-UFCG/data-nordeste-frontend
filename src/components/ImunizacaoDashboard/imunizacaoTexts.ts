import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";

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
  // Feedback dos painéis (12/2026): era "Quantidade de doses aplicadas".
  doses: "Doses aplicadas",
  populacao: "População-alvo",

  // Feedback dos painéis (12/2026): era "Meta e doses por público-alvo".
  publicos: "Meta e doses aplicadas por público-alvo",
  mapa: "Cobertura vacinal",

  // Feedback dos painéis (12/2026): era "Cobertura por imunobiológico".
  vacinas: "Cobertura vacinal por tipo de vacina",
} as const;

// Fonte da imagem baixada.
export const IMUNIZACAO_SOURCE =
  "Fonte: Ministério da Saúde, Programa Nacional de Imunizações · Data Nordeste";

// Linha "Fonte dos dados" acima do botão do catálogo, da linha "Imunização" da
// aba "Fontes dos painéis" do documento de feedback (12/2026). Reverte o pedido
// de 30/11/2026, que a tinha tirado dos painéis novos.
export const IMUNIZACAO_DATA_SOURCE =
  "Fonte dos dados: Ministério da Saúde (MS). Secretaria de Vigilância em Saúde e Ambiente (SVSA). Departamento do Programa Nacional de Imunizações (DPNI) - Cobertura Vacinal por Município de Residência.";

export const IMUNIZACAO_MAP_LABEL = "Mapa da cobertura vacinal por município";

export const IMUNIZACAO_POSTER_SUBTITLE =
  "Municípios por cobertura vacinal (todas as vacinas)";

// Textos dos ⓘ. IMPORTANT: doses e público-alvo somam todas as vacinas; uma
// criança toma várias doses e entra no público-alvo de várias vacinas, então
// os números não são pessoas.
// INTENTIONAL: textos da revisão copiados como vieram (PDF "Texto base (i)
// painéis 2.0", 02/12/2026). O do público-alvo vem do documento de feedback
// dos painéis (12/2026), palavra por palavra, com o enter e o negrito de lá;
// o das vacinas perdeu a frase da linha tracejada, que o mesmo feedback tirou.
export const IMUNIZACAO_INFO = {
  doses:
    "Total de doses de todas as vacinas aplicadas no ano selecionado, contabilizadas pelo município de residência de quem as recebeu. Uma mesma pessoa pode receber várias doses e, assim, contribuir mais de uma vez para o total.",
  populacao:
    "Soma do número de pessoas que cada vacina deveria alcançar no território e no ano selecionados. Uma mesma pessoa, por exemplo, pode fazer parte do público-alvo de várias vacinas e contribuir mais de uma vez para o total.",
  publicos: [
    [
      "Comparação entre o número de ",
      { bold: "doses de vacinas aplicadas" },
      " e a ",
      { bold: "meta de vacinação" },
      ", considerando o público-alvo de cada grupo etário do calendário vacinal, o ano e o recorte geográfico selecionados.",
    ],
    [
      "A categoria multifaixa etária reúne vacinas indicadas para mais de uma faixa de idade. Os valores apresentados correspondem à soma dos dados das vacinas de cada grupo, não representando necessariamente o número de pessoas vacinadas, uma vez que uma mesma pessoa pode receber várias doses e integrar o público-alvo de diferentes vacinas.",
    ],
  ],
  mapa: "A cobertura vacinal é a taxa calculada dividindo o total de doses aplicadas pela soma dos públicos-alvo de todas as vacinas incluídas no painel. Cada dose é contabilizada no município onde a pessoa vacinada mora, mesmo quando foi aplicada em outro município. Como a população-alvo é estimada, a taxa pode ultrapassar 100% quando o número de doses aplicadas supera essa estimativa.",
  vacinas:
    "Taxa de cobertura de cada vacina, calculada dividindo o número de doses aplicadas pelo público-alvo correspondente. O painel mostra a meta do Ministério da Saúde para cada vacina, quando disponível.",
} as const satisfies Record<
  "doses" | "populacao" | "publicos" | "mapa" | "vacinas",
  ProtoInfoText
>;

// Feedback dos painéis (12/2026): título "Saiba mais" e o texto do
// documento, em cinco parágrafos: o primeiro é o resumo, os outros vão em
// `paragraphs`. Só os espaços duplos do documento viraram um espaço.
export const IMUNIZACAO_SAIBA_MAIS_TITLE = "Saiba mais";

export const IMUNIZACAO_SAIBA_MAIS_SUMMARY =
  "A imunização é o processo de proteção do organismo contra doenças, principalmente por meio da vacinação, sendo essa uma das principais políticas públicas de prevenção em saúde pública. Por meio da vacinação, é possível reduzir a circulação de agentes causadores de doenças, proteger indivíduos e contribuir para a proteção coletiva da população.";

export const IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS = [
  "Um dos principais indicadores utilizados para acompanhar esse processo é a taxa de cobertura vacinal, que representa a proporção de pessoas vacinadas em relação ao público-alvo definido para cada imunizante. Os dados de cobertura vacinal permitem analisar o alcance das ações de vacinação, comparar municípios e identificar situações em que a população pode estar mais exposta a doenças preveníveis.",
  "A análise da cobertura vacinal deve considerar que diferentes vacinas são destinadas a grupos específicos, definidos de acordo com fatores como idade, condições de saúde e recomendações do Programa Nacional de Imunizações. Por esse motivo, os resultados podem variar entre imunobiológicos e públicos-alvo de acordo com as suas necessidades.",
  "Os imunobiológicos, como vacinas, soros e antitoxinas, desempenham papel fundamental na prevenção, no controle e na eliminação de doenças de importância para a saúde pública.",
  "O acompanhamento desses indicadores é valioso para identificar desafios, monitorar o alcance das metas de vacinação e apoiar ações voltadas à ampliação da proteção da população.",
] as const;
