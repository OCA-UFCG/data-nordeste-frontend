// Textos do painel de analfabetismo, do protótipo (`AN_INFO` e
// `analfContent`). Fora dos componentes para a página (servidor) e o painel
// (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const ANALFABETISMO_LEAD =
  "Veja quantas pessoas de 15 anos ou mais não sabem ler ou escrever, como esse número mudou desde 2000 e como a taxa varia por município, idade e cor ou raça.";

// Fonte da imagem baixada; na página, ela fica só na seção "Fonte dos dados".
export const ANALFABETISMO_CARD_SOURCE = "Fonte: IBGE · Data Nordeste";

export const ANALFABETISMO_CARD_TITLES = {
  bigNumber:
    "Pessoas com 15 anos ou mais que não sabem ler ou escrever um simples bilhete",
  porte: "Taxa de analfabetismo por porte municipal",
  map: "Taxa de analfabetismo",
  corIdade: "Taxa de analfabetismo por cor ou raça",
  meta: "Progresso da meta de alfabetização",
  serie: "Dinâmica temporal do número de pessoas não alfabetizadas",
} as const;

// Textos dos ⓘ, do documento "Texto base (i) painéis 2.0" (equipe, 12/2026).
// O mapa não tem texto no documento e mantém a redação do protótipo.
export const ANALFABETISMO_CARD_INFO = {
  bigNumber:
    "Número de pessoas nessa faixa etária que não sabem ler e escrever um bilhete simples, no território e no ano selecionados.",
  meta: "Taxa de alfabetização das pessoas de 15 anos ou mais no território selecionado. Os 100% representam a erradicação do analfabetismo absoluto, objetivo da Meta 9 do Plano Nacional de Educação, aprovado em 2014.",
  map: "Taxa de analfabetismo de cada município em comparação com a média nacional do ano.",
  serie:
    "Número de pessoas de 15 anos ou mais que não sabiam ler e escrever um bilhete simples no território selecionado, segundo os Censos Demográficos de 2000, 2010 e 2022.",
  porte:
    "Percentual de pessoas de 15 anos ou mais que não sabem ler e escrever um bilhete simples, em cada grupo de municípios conforme o número de habitantes. A linha pontilhada indica a taxa nacional de analfabetismo, do ano selecionado.",
  corIdade:
    "Taxa de analfabetismo da população de 15 anos ou mais, calculada para cada faixa etária e grupo de cor ou raça. O indicador considera as pessoas que não sabem ler e escrever um bilhete simples.",
} as const;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const ANALFABETISMO_VALUE_LABEL = "Taxa de analfabetismo";

export const ANALFABETISMO_SAIBA_MAIS_TITLE =
  "Saiba mais sobre o analfabetismo";

export const ANALFABETISMO_SAIBA_MAIS_SUMMARY =
  "É considerada analfabeta a pessoa de 15 anos ou mais que não sabe ler ou escrever um bilhete simples.";

export const ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS = [
  "A análise permite identificar desigualdades educacionais entre municípios, idades e grupos de cor ou raça.",
  "As informações ajudam a acompanhar a meta de alfabetização e a direcionar políticas públicas de educação.",
] as const;
