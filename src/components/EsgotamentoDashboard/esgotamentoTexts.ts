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

// Textos dos ⓘ: documento "Texto base (i) painéis 2.0" da equipe (02/12/2026).
export const ESGOTAMENTO_CARD_INFO = {
  rede: "Percentual de domicílios cujo banheiro ou sanitário está ligado diretamente a um sistema de coleta que conduz o esgoto para a rede geral ou pluvial da área.",
  semBanheiro:
    "Percentual de domicílios que não possuem banheiro nem sanitário.",
  serie:
    "Percentual de domicílios conectados à rede geral de esgoto ou à rede pluvial nos Censos Demográficos de 2000, 2010 e 2022.",
  map: "Distribuição espacial do percentual de domicílios com esgotamento sanitário por rede geral ou pluvial.",
  ranking:
    "Ranking dos municípios de acordo com o percentual de domicílios sem banheiro e/ou sanitário, em relação ao total de domicílios particulares permanentes ocupados do município. Os municípios são ordenados do maior para o menor percentual, permitindo identificar os territórios com maiores carências de infraestrutura sanitária.",
} as const;

// A observação fica ao final do balão, com o rótulo em destaque.
export const ESGOTAMENTO_TIPOS_INFO_PARAGRAPHS = [
  "Distribuição dos domicílios por tipo de esgotamento sanitário.",
  "As classificações foram adaptadas entre os censos, para garantir padronização e comparabilidade, e por isso pode haver diferenças de nomenclatura e agrupamento dos dados.",
] as const;

// Rótulos do número no balão dos gráficos e do mapa.
export const ESGOTAMENTO_VALUE_LABEL = "Domicílios";
export const ESGOTAMENTO_REDE_LABEL =
  "Domicílios com esgotamento por rede geral ou pluvial";
export const ESGOTAMENTO_SEM_BANHEIRO_LABEL =
  "Domicílios sem banheiro e/ou sanitário";

// INTENTIONAL: a base tem zero nessas três categorias em 2000 e soma tudo em
// "Outra forma"; não se sabe se é o Censo 2000 ou a ingestão (fora deste
// repo). A rosca mostra o que a base tem, com este aviso.
export const ESGOTAMENTO_NOTA_2000 =
  "Em 2000, fossa rudimentar, vala e rio, lago ou mar estão somados em Outra forma.";

export const ESGOTAMENTO_SAIBA_MAIS_TITLE = "Saiba mais";

export const ESGOTAMENTO_SAIBA_MAIS_SUMMARY =
  "O esgotamento sanitário corresponde ao conjunto de obras e instalações destinadas à coleta, ao transporte e à disposição final das águas residuárias, de forma adequada do ponto de vista sanitário. Esse serviço é um dos componentes fundamentais do saneamento básico, contribuindo para a saúde pública, a preservação ambiental e a qualidade de vida da população.";

export const ESGOTAMENTO_SAIBA_MAIS_PARAGRAPHS = [
  "As formas de esgotamento variam desde sistemas coletivos, como a rede geral de esgoto ou pluvial, até soluções individuais, como as fossas sépticas ou fossas-filtro. Enquanto algumas alternativas permitem o tratamento adequado dos resíduos, outras, como o lançamento em valas, corpos d’água (rios, lagos, córregos ou mar), fossas rudimentares ou buraco e outras formas (resíduos descartados em sacos, potes, etc.), podem representar riscos à saúde e ao meio ambiente.",
  "Conhecer os dados relacionados ao tema permite entender as condições de infraestrutura dos territórios e os desafios relacionados à ampliação do acesso a serviços adequados de saneamento. Além disso, essas informações também possibilitam identificar as diferentes formas de atendimento sanitário, analisar desigualdades estruturais entre municípios e territórios e reconhecer situações de maior vulnerabilidade social e sanitária.",
] as const;

export const ESGOTAMENTO_TIPOS_INFO_NOTE =
  "Municípios criados depois do ano 2000 só possuem dados a partir dos censos realizados após sua criação oficial.";
