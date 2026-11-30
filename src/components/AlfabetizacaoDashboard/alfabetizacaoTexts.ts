import type { AlfabetizacaoGrupoId } from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";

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

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

// Textos dos ⓘ, da aba Alfabetização do protótipo (`AL_INFO`). Os dos números
// de destaque não estão no protótipo (que só tem o botão): seguem a definição
// do "Saiba mais". `pessoas` no plural: "pessoas quilombolas".
const infoFor = (pessoas: string, homensEMulheres: string) => ({
  alfabetizados: `${capitalize(pessoas)} de 15 anos ou mais que sabem ler e escrever pelo menos um bilhete simples.`,
  naoAlfabetizados: `${capitalize(pessoas)} de 15 anos ou mais que não sabem ler e escrever um bilhete simples.`,
  serie: `Percentual de alfabetizados e não alfabetizados entre as ${pessoas} de 15 anos ou mais, em cada Censo.`,
  comparativo: `Percentual de alfabetizados e não alfabetizados entre as ${pessoas} e na população total, 15 anos ou mais.`,
  mapa: `Percentual de ${pessoas} de 15 anos ou mais que sabem ler e escrever, por município.`,
  estados: `Taxa de alfabetização das ${pessoas} de 15 anos ou mais em cada estado.`,
  faixas: `Taxa de alfabetização por grupo de idade, para ${homensEMulheres}.`,
});

const QUILOMBOLA_INFO = infoFor(
  "pessoas quilombolas",
  "homens e mulheres quilombolas",
);

const INDIGENA_INFO = infoFor(
  "pessoas indígenas",
  "homens e mulheres indígenas",
);

const QUILOMBOLA_TEXTS: AlfabetizacaoTexts = {
  title: "Alfabetização da população quilombola",
  barTitle: "Alfabetização quilombola",
  lead: "Veja quantas pessoas quilombolas de 15 anos ou mais sabem ler e escrever, por estado, idade e sexo, em comparação com a população total.",
  grupoLabel: "Quilombolas",
  semPopulacao: "população quilombola",
  cardSource: "Fonte: IBGE, Censo 2022 · Data Nordeste",
  mapLabel: "Mapa da taxa de alfabetização quilombola por município",
  posterSubtitle:
    "Municípios por taxa de alfabetização da população quilombola",
  info: {
    ...QUILOMBOLA_INFO,
    mapa: `${QUILOMBOLA_INFO.mapa} Municípios sem população quilombola aparecem como “Sem dado”.`,
  },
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
  posterSubtitle: "Municípios por taxa de alfabetização da população indígena",
  info: {
    ...INDIGENA_INFO,
    mapa: `${INDIGENA_INFO.mapa} Municípios sem população indígena aparecem como “Sem dado”.`,
  },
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
