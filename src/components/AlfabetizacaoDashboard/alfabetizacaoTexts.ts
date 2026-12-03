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
  comparativo: "Comparativo entre taxas de alfabetização",
  mapa: "Taxa de alfabetização",
  estados: "Taxa de alfabetização por estado",
  faixas: "Alfabetização por faixa etária e sexo",
} as const;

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

  // Fonte da imagem baixada. INTENTIONAL: a página não repete a linha "Fonte
  // dos dados" acima do botão do catálogo, que os outros painéis têm (pedido
  // da equipe, 30/11/2026); na tela, a fonte aparece no "Censo" dos big numbers.
  cardSource: string;
  mapLabel: string;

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
    string
  >;
  saibaMaisTitle: string;
  saibaMaisParagraphs: readonly string[];
};

// Textos dos ⓘ, do documento "Texto base (i) painéis 2.0" (equipe, 12/2026).
// Cada população tem a sua redação: o documento não usa o mesmo molde para as
// duas, então não há função que gere os textos a partir do nome do grupo.
const QUILOMBOLA_INFO = {
  alfabetizados:
    "Quantidade de pessoas quilombolas de 15 anos ou mais alfabetizadas, ou seja, que possuem habilidades básicas de leitura e escrita, como compreender ou redigir um bilhete simples.",
  naoAlfabetizados:
    "Quantidade de pessoas quilombolas de 15 anos ou mais não alfabetizadas (analfabetas), ou seja, que não possuem habilidades básicas de leitura e escrita, como compreender ou redigir um bilhete simples.",

  // INTENTIONAL: o painel quilombola só tem o Censo 2022, então o card da
  // série não aparece e o documento não traz texto para ele; fica a redação
  // antiga só para o tipo continuar completo.
  serie:
    "Percentual de alfabetizados e não alfabetizados entre as pessoas quilombolas de 15 anos ou mais, em cada Censo.",
  comparativo:
    "Comparativo da taxa de alfabetização entre a população quilombola e a população total, considerando pessoas de 15 anos ou mais.",
  mapa: "A taxa de alfabetização é dada pela proporção de pessoas quilombolas alfabetizadas em relação ao total da população de referência. Cada município é representado pela cor correspondente à sua faixa de taxa de alfabetização.",
  estados:
    "Taxa de alfabetização da população quilombola por estado da região selecionada.",
  faixas:
    "Taxa de alfabetização da população quilombola por faixa etária e sexo. Passe o mouse ou toque em uma faixa para ver os valores.",
};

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
  mapLabel: "Mapa da taxa de alfabetização quilombola por município",
  mapClasses: ALFABETIZACAO_MAP_CLASSES.quilombola,
  posterSubtitle:
    "Municípios por taxa de alfabetização da população quilombola",
  info: QUILOMBOLA_INFO,
  saibaMaisTitle: "Saiba mais sobre a alfabetização quilombola",
  saibaMaisParagraphs: [
    "A análise permite identificar diferenças entre estados e municípios, faixas etárias e sexos, além de comparar a população quilombola com a população total.",
    "As informações ajudam a evidenciar desigualdades educacionais e a direcionar políticas públicas de educação.",
  ],
};

const INDIGENA_TEXTS: AlfabetizacaoTexts = {
  title: "Alfabetização da população indígena",
  barTitle: "Alfabetização indígena",
  lead: "Veja quantas pessoas indígenas de 15 anos ou mais sabem ler e escrever, por município, estado, idade e sexo, e como a taxa mudou desde 2010.",
  grupoLabel: "Indígenas",
  semPopulacao: "população indígena",
  cardSource: "Fonte: IBGE, Censos 2010 e 2022 · Data Nordeste",
  mapLabel: "Mapa da taxa de alfabetização indígena por município",
  mapClasses: ALFABETIZACAO_MAP_CLASSES.indigena,
  posterSubtitle: "Municípios por taxa de alfabetização da população indígena",
  info: INDIGENA_INFO,
  saibaMaisTitle: "Saiba mais sobre a alfabetização indígena",
  saibaMaisParagraphs: [
    "A análise permite identificar diferenças entre estados e municípios, faixas etárias e sexos, acompanhar a mudança entre os Censos de 2010 e 2022 e comparar a população indígena com a população total.",
    "As informações ajudam a evidenciar desigualdades educacionais e a direcionar políticas públicas de educação.",
  ],
};

export const ALFABETIZACAO_TEXTS: Record<
  AlfabetizacaoGrupoId,
  AlfabetizacaoTexts
> = { quilombola: QUILOMBOLA_TEXTS, indigena: INDIGENA_TEXTS };
