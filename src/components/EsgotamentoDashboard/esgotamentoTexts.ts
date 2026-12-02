// Textos do painel de esgotamento sanitário. Títulos, abertura e "Saiba mais"
// vêm do Figma; o Figma não tem os ⓘ nem os parágrafos do "Ler mais", que
// seguem as definições do Censo do IBGE. Fora dos componentes para a página
// (servidor) e o painel (cliente) lerem a mesma redação.

// Fallback da capa quando o Contentful não tem a entrada.
export const ESGOTAMENTO_LEAD =
  "Veja quantos domicílios estão ligados à rede de esgoto, que outras formas de esgotamento são usadas e onde faltam banheiro e sanitário.";

// Fonte da imagem baixada; na página, ela fica só na linha "Fonte dos dados".
export const ESGOTAMENTO_CARD_SOURCE =
  "Fonte: IBGE, Censo Demográfico · Data Nordeste";

export const ESGOTAMENTO_BIG_NUMBER_LABELS = {
  rede: "Domicílios conectados à rede geral de esgoto ou à rede pluvial",
  semBanheiro: "Domicílios sem banheiro e/ou sanitário",
} as const;

export const ESGOTAMENTO_CARD_TITLES = {
  serie: "Dinâmica temporal dos domicílios conectados à rede geral ou pluvial",
  tipos: "Tipo de esgotamento sanitário",
  map: "Percentual de domicílios conectados à rede geral ou pluvial",
  ranking: "Percentual de domicílios sem banheiro e/ou sanitário",
} as const;

export const ESGOTAMENTO_CARD_INFO = {
  rede: "Percentual de domicílios cujo esgoto do banheiro ou sanitário vai para a rede geral de esgoto ou para a rede pluvial.",
  semBanheiro:
    "Percentual de domicílios que não tinham banheiro nem sanitário, segundo o Censo do IBGE.",
  serie:
    "Percentual de domicílios ligados à rede geral de esgoto ou pluvial em cada Censo (2000, 2010 e 2022).",
  tipos:
    "Distribuição dos domicílios pela forma de esgotamento do banheiro ou sanitário. No centro, o total de domicílios do recorte.",
  map: "Percentual de domicílios ligados à rede geral de esgoto ou pluvial em cada município.",
  ranking:
    "Os 13 municípios da área (ou dos estados escolhidos) com maior percentual de domicílios sem banheiro nem sanitário.",
} as const;

// Rótulos do número no balão dos gráficos e do mapa.
export const ESGOTAMENTO_VALUE_LABEL = "Domicílios";
export const ESGOTAMENTO_REDE_LABEL = "Domicílios na rede geral ou pluvial";
export const ESGOTAMENTO_SEM_BANHEIRO_LABEL =
  "Domicílios sem banheiro e/ou sanitário";

// INTENTIONAL: a base tem zero nessas três categorias em 2000 e soma tudo em
// "Outra forma"; não se sabe se é o Censo 2000 ou a ingestão (fora deste
// repo). A rosca mostra o que a base tem, com este aviso.
export const ESGOTAMENTO_NOTA_2000 =
  "Em 2000, fossa rudimentar, vala e rio, lago ou mar estão somados em Outra forma.";

// O "Veja análise" entra antes do texto (decisão de 01/12/2026).
export const ESGOTAMENTO_VEJA_ANALISE_EMPTY =
  "A análise deste painel ainda está em preparação.";

export const ESGOTAMENTO_SAIBA_MAIS_TITLE =
  "Saiba mais sobre o esgotamento sanitário";

export const ESGOTAMENTO_SAIBA_MAIS_SUMMARY =
  "O esgotamento sanitário é a forma como o domicílio afasta e destina os dejetos: rede geral ou pluvial, fossa, vala, corpos de água ou outra forma.";

export const ESGOTAMENTO_SAIBA_MAIS_PARAGRAPHS = [
  "Os dados vêm dos Censos Demográficos do IBGE de 2000, 2010 e 2022 e consideram os domicílios particulares permanentes de cada município.",
  "Saber quantos domicílios estão ligados à rede geral e onde ainda faltam banheiro e sanitário ajuda a planejar investimentos em saneamento básico e a priorizar os municípios com maior carência.",
] as const;
