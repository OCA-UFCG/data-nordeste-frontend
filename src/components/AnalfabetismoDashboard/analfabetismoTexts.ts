import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";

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
// Mapa, meta e porte vêm do documento de feedback dos painéis (12/2026, aba
// Analfabetismo), palavra por palavra, com o negrito de lá.
export const ANALFABETISMO_CARD_INFO = {
  bigNumber:
    "Número de pessoas nessa faixa etária que não sabem ler e escrever um bilhete simples, no território e no ano selecionados.",
  meta: "Taxa de alfabetização das pessoas de 15 anos ou mais no território selecionado. 100% representa a erradicação do analfabetismo absoluto, objetivo da Meta 9 do Plano Nacional de Educação, aprovado em 2014.",
  map: [
    [
      "O mapa compara a ",
      { bold: "taxa de analfabetismo" },
      " de cada município com a taxa nacional do ano selecionado. Uma taxa abaixo da nacional indica que, entre as pessoas de 15 anos ou mais, a proporção das que não sabem ler ou escrever um bilhete simples é menor no município do que no país.",
    ],
  ],
  serie:
    "Número de pessoas de 15 anos ou mais que não sabiam ler e escrever um bilhete simples no território selecionado, segundo os Censos Demográficos de 2000, 2010 e 2022.",
  porte: [
    [
      { bold: "Taxa de analfabetismo" },
      " por porte populacional dos municípios, considerando o ano e o recorte geográfico selecionados. A taxa corresponde ao percentual de pessoas com 15 anos ou mais de idade que não sabem ler e escrever um bilhete simples, em relação ao total da população da mesma faixa etária em cada grupo de municípios. A linha pontilhada representa a taxa nacional de analfabetismo do ano selecionado, utilizada como referência para comparação.",
    ],
  ],
  corIdade:
    "Taxa de analfabetismo da população de 15 anos ou mais, calculada para cada faixa etária e grupo de cor ou raça. O indicador considera as pessoas que não sabem ler e escrever um bilhete simples.",
} as const satisfies Record<string, ProtoInfoText>;

// Rótulo do número no tooltip dos gráficos e do mapa.
export const ANALFABETISMO_VALUE_LABEL = "Taxa de analfabetismo";

// Feedback dos painéis (12/2026, aba Analfabetismo, ajustes gerais 1 e 5):
// título curto e o texto novo em quatro parágrafos, sempre aberto.
export const ANALFABETISMO_SAIBA_MAIS_TITLE = "Saiba mais";

export const ANALFABETISMO_SAIBA_MAIS_SUMMARY =
  "O analfabetismo é um dos principais indicadores educacionais utilizados para avaliar as condições de educação, escolaridade e inclusão social. Segundo o Instituto Brasileiro de Geografia e Estatística (IBGE), são consideradas analfabetas as pessoas com 15 anos ou mais que não possuem habilidades básicas de leitura e escrita, como ler ou escrever um bilhete simples. Acompanhar este dado ao longo do tempo permite compreender os avanços que a educação tem conquistado e os desafios que a educação básica ainda enfrenta nos diferentes territórios.";

export const ANALFABETISMO_SAIBA_MAIS_PARAGRAPHS = [
  "A taxa de analfabetismo representa a proporção de pessoas não alfabetizadas em relação ao total da população. Sua redução está diretamente associada à ampliação do acesso à educação, ao desenvolvimento humano, ao fortalecimento da cidadania e à ampliação das oportunidades sociais e econômicas. Por esse motivo, a taxa de alfabetização é amplamente utilizada no monitoramento de metas educacionais e na formulação de políticas públicas voltadas à alfabetização e à inclusão educacional.",
  "É importante ressaltar que a distribuição do analfabetismo não ocorre de forma homogênea, de modo que as diferenças entre faixas etárias, grupos populacionais e portes municipais podem refletir desigualdades históricas de acesso à educação e revelar contextos de maior vulnerabilidade social. Por isso, a análise dessas dinâmicas pode contribuir para a identificação de territórios e populações que demandam maior atenção de políticas públicas voltadas à redução das desigualdades educacionais e à promoção da equidade.",
  "Ao interpretar os dados históricos, é fundamental enfatizar que alguns municípios foram criados ou desmembrados entre os censos demográficos. Essas mudanças podem influenciar comparações entre períodos e devem ser observadas na análise das séries históricas e dos indicadores educacionais.",
] as const;
