import type { ProtoInfoText } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { AlfabetizacaoGrupoId } from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import { ALFABETIZACAO_MAP_CLASSES } from "@/features/panels/alfabetizacao/alfabetizacaoMapClasses";
import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Textos dos painéis de alfabetização (Figma "Alfabetização quilombola ·
// desktop", "Alfabetização indígena · desktop" e a aba Alfabetização do
// protótipo navegável). Ficam fora dos componentes para a página (servidor) e
// o painel (cliente) lerem a mesma redação.

// Selo da capa quando o Contentful não responde ("Painel de Educação").
export const ALFABETIZACAO_MACROTHEME = "Educação";

export const ALFABETIZACAO_CARD_TITLES = {
  serie: "Série histórica da taxa de alfabetização",

  // Feedback dos painéis (12/2026), pedido para os dois painéis.
  comparativo: "Comparativo alfabetização por população",
  mapa: "Taxa de alfabetização",
  estados: "Taxa de alfabetização por estado",
  faixas: "Alfabetização por faixa etária e sexo",
} as const;

// Resumo do "Saiba mais" indígena (o quilombola tem o texto do feedback).
export const ALFABETIZACAO_SAIBA_MAIS_SUMMARY =
  "É considerada alfabetizada a pessoa que sabe ler e escrever pelo menos um bilhete simples. A taxa de alfabetização é o percentual de pessoas de 15 anos ou mais nessa condição.";

/** O que muda de um painel de alfabetização para o outro. */
export type AlfabetizacaoTexts = {
  title: string;

  // Nome do painel na barra de filtros (`.fb-nm`).
  barTitle: string;

  // Fallback da capa: o texto de abertura do Figma.
  lead: string;

  // Rótulo da população no comparativo ("Quilombolas") e no aviso sem dados.
  grupoLabel: string;
  semPopulacao: string;

  // Fonte da imagem baixada.
  cardSource: string;

  // Linha "Fonte dos dados" acima do botão do catálogo, da aba "Fontes dos
  // painéis" do documento de feedback (12/2026). Antes (30/11/2026) a fonte
  // ficava no "Censo" dos big numbers, que o feedback pediu para tirar.
  dataSource: string;
  mapLabel: string;

  // Pílula da legenda dos municípios sem a população; sem ele, "Sem dado".
  mapNoDataLabel?: string;

  // Classes do mapa: cada população segue a legenda do seu Figma/QGIS.
  mapClasses: readonly QgisClass[];
  posterSubtitle: string;
  info: Record<
    | "alfabetizados"
    | "naoAlfabetizados"
    | "serie"
    | "comparativo"
    | "mapa"
    | "estados"
    | "faixas",
    ProtoInfoText
  >;
  saibaMaisTitle: string;
  saibaMaisSummary: string;
  saibaMaisParagraphs: readonly string[];
};

// Taxa definida nos ⓘ quilombolas, com o termo em negrito no documento.
const QUILOMBOLA_TAXA =
  "é dada pela proporção de pessoas quilombolas alfabetizadas em relação ao total da população de referência.";

// Textos dos ⓘ, do documento "Texto base (i) painéis 2.0" (equipe, 12/2026);
// big numbers, mapa, estados e faixas do quilombola vêm do documento de
// feedback dos painéis (12/2026), palavra por palavra, com os parágrafos e o
// negrito de lá. Cada população tem a sua redação: o documento não usa o mesmo
// molde para as duas, então não há função que gere os textos a partir do nome
// do grupo.
const QUILOMBOLA_INFO = {
  alfabetizados:
    "Número de pessoas que se autodeclaram quilombolas, com 15 anos ou mais de idade, que são alfabetizadas, ou seja, que sabem ler e escrever um bilhete simples no idioma que conhecem.",
  naoAlfabetizados:
    "Número de pessoas que se autodeclaram quilombolas, com 15 anos ou mais de idade, não alfabetizadas, ou seja, que não possuem habilidades básicas de leitura e escrita, como compreender ou redigir um bilhete simples.",

  // INTENTIONAL: o painel quilombola só tem o Censo 2022, então o card da
  // série não aparece e o documento não traz texto para ele; fica a redação
  // antiga só para o tipo continuar completo.
  serie:
    "Percentual de alfabetizados e não alfabetizados entre as pessoas quilombolas de 15 anos ou mais, em cada Censo.",
  comparativo:
    "Comparativo da taxa de alfabetização entre a população quilombola e a população total, considerando pessoas de 15 anos ou mais.",
  mapa: [
    [
      "Distribuição espacial da ",
      { bold: "taxa de alfabetização" },
      ` da população quilombola por município. A taxa ${QUILOMBOLA_TAXA}`,
    ],
    [
      "Na legenda, 0% indica que o município tem pessoas quilombolas nessa faixa etária e nenhuma delas foi registrada como alfabetizada. Os municípios sem população quilombola aparecem como “Sem dados”.",
    ],
  ],
  estados: [["A ", { bold: "taxa de alfabetização" }, ` ${QUILOMBOLA_TAXA}`]],
  faixas: [
    [
      { bold: "Taxa de alfabetização" },
      ` da população quilombola por faixa etária e sexo. A taxa de alfabetização ${QUILOMBOLA_TAXA}`,
    ],
  ],
} as const satisfies AlfabetizacaoTexts["info"];

const INDIGENA_INFO = {
  alfabetizados:
    "Quantidade de pessoas indígenas de 15 anos ou mais que sabem ler e escrever um bilhete simples.",
  naoAlfabetizados:
    "Quantidade de pessoas indígenas de 15 anos ou mais que não sabem ler ou escrever um bilhete simples.",
  serie:
    "Comparação dos percentuais de pessoas indígenas de 15 anos ou mais alfabetizadas e não alfabetizadas nos Censos Demográficos de 2010 e 2022. A partir de 2010, a pergunta sobre cor ou raça passou a ser feita em todos os domicílios do censo, sendo o marco inicial da série dos dados.",
  comparativo:
    "Comparação das taxas de alfabetização da população indígena e da população total no território e no ano selecionados, considerando as pessoas de 15 anos ou mais de cada grupo.",
  mapa: "Percentual de pessoas indígenas de 15 anos ou mais que sabem ler e escrever um bilhete simples em cada município. Na legenda, 0% indica que o município tem pessoas indígenas nessa faixa etária e nenhuma delas foi registrada como alfabetizada. Os municípios sem população indígena aparecem como Sem dado.",
  estados:
    "Percentual de pessoas indígenas de 15 anos ou mais que sabem ler e escrever um bilhete simples, para cada estado da região selecionada.",
  faixas:
    "Percentual de pessoas indígenas alfabetizadas em cada faixa etária, entre homens e mulheres de 15 anos ou mais.",
};

const QUILOMBOLA_TEXTS: AlfabetizacaoTexts = {
  title: "Alfabetização da população quilombola",
  barTitle: "Alfabetização quilombola",
  lead: "Veja quantas pessoas quilombolas de 15 anos ou mais sabem ler e escrever, por estado, idade e sexo, em comparação com a população total.",
  grupoLabel: "Quilombolas",
  semPopulacao: "população quilombola",
  cardSource: "Fonte: IBGE, Censo 2022 · Data Nordeste",
  dataSource:
    "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE, 2022).",
  mapLabel: "Mapa da taxa de alfabetização quilombola por município",
  mapClasses: ALFABETIZACAO_MAP_CLASSES.quilombola,
  mapNoDataLabel: "Sem dados",
  posterSubtitle:
    "Municípios por taxa de alfabetização da população quilombola",
  info: QUILOMBOLA_INFO,

  // Feedback dos painéis (12/2026): título "Saiba mais" e o texto inteiro
  // num parágrafo, como no documento.
  saibaMaisTitle: "Saiba mais",
  saibaMaisSummary:
    "A alfabetização indica a condição das pessoas quilombolas com 15 anos ou mais em relação à capacidade de ler e escrever. Segundo o Instituto Brasileiro de Geografia e Estatística (IBGE), é considerada alfabetizada a pessoa que sabe ler e escrever pelo menos um bilhete simples. A pessoa que não consegue realizar essa atividade é considerada não alfabetizada. A taxa de alfabetização corresponde ao percentual de pessoas quilombolas com 15 anos ou mais que sabem ler e escrever. Já a taxa de não alfabetização representa o percentual de pessoas dessa mesma faixa etária que não possuem essas habilidades. O IBGE considera quilombola a pessoa que assim se declarou ou se considerou quilombola. A população total, utilizada como referência para comparação no painel, abrange todas as pessoas residentes no território analisado, independentemente de suas características demográficas, étnico-raciais ou socioeconômicas. A análise permite identificar diferenças na alfabetização da população quilombola entre estados e municípios, faixas etárias e sexos, além de possibilitar a comparação com a população total. Essas informações contribuem para evidenciar desigualdades educacionais e apoiar a formulação e o direcionamento de políticas públicas de educação que considerem as especificidades sociais, culturais e territoriais das comunidades quilombolas.",
  saibaMaisParagraphs: [],
};

const INDIGENA_TEXTS: AlfabetizacaoTexts = {
  title: "Alfabetização da população indígena",
  barTitle: "Alfabetização indígena",
  lead: "Veja quantas pessoas indígenas de 15 anos ou mais sabem ler e escrever, por município, estado, idade e sexo, e como a taxa mudou desde 2010.",
  grupoLabel: "Indígenas",
  semPopulacao: "população indígena",
  cardSource: "Fonte: IBGE, Censos 2010 e 2022 · Data Nordeste",
  dataSource:
    "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).",
  mapLabel: "Mapa da taxa de alfabetização indígena por município",
  mapClasses: ALFABETIZACAO_MAP_CLASSES.indigena,
  posterSubtitle: "Municípios por taxa de alfabetização da população indígena",
  info: INDIGENA_INFO,
  saibaMaisTitle: "Saiba mais sobre a alfabetização indígena",
  saibaMaisSummary: ALFABETIZACAO_SAIBA_MAIS_SUMMARY,
  saibaMaisParagraphs: [
    "A análise permite identificar diferenças entre estados e municípios, faixas etárias e sexos, acompanhar a mudança entre os Censos de 2010 e 2022 e comparar a população indígena com a população total.",
    "As informações ajudam a evidenciar desigualdades educacionais e a direcionar políticas públicas de educação.",
  ],
};

export const ALFABETIZACAO_TEXTS: Record<
  AlfabetizacaoGrupoId,
  AlfabetizacaoTexts
> = { quilombola: QUILOMBOLA_TEXTS, indigena: INDIGENA_TEXTS };
