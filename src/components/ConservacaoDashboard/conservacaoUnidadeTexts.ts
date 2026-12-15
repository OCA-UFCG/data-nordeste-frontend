import type { ReactNode } from "react";
import { CONSERVACAO_CREDIT_SHORT } from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  UC_BIOMAS_INFO,
  UC_CATEGORIA_INFO,
  UC_GRUPO_INFO,
  UC_INSTRUMENTOS_INFO,
  UC_MAPA_INFO,
} from "@/components/ConservacaoDashboard/conservacaoInfo";

// Título, ícone, tom e macrotema do painel ficam em `conservacaoTheme.ts`,
// junto da casca; aqui só os textos da aba por unidade.
export const UC_FILTER_LABEL = "Unidade de Conservação";

// Vai na imagem baixada de cada card. A decisão do time de 30/11/2026 tirou a
// linha "Fonte dos dados" desta aba; o Feedback dos painéis (12/2026) pediu a
// fonte nas 2 páginas, e ela voltou no rodapé (`CONSERVACAO_SOURCE`). A
// imagem leva também o Censo, de onde vem a população.
export const UC_CARD_SOURCE = `${CONSERVACAO_CREDIT_SHORT} e Censo Demográfico do IBGE (2022)`;

export const UC_BIG_NUMBER_TITLES = {
  area: "Área (ha)",
  ano: "Ano de criação",
  grupo: "Grupo de Unidade de Conservação",
  categoria: "Categoria de Unidade de Conservação",
  esfera: "Esfera administrativa",
  biomas: "Bioma(s)",
} as const;

export type UcBigNumberKey = keyof typeof UC_BIG_NUMBER_TITLES;

// IMPORTANT: Grupo, Categoria e Bioma(s) vêm do Doc de revisão (14/12/2026,
// em `conservacaoInfo.tsx`); Área, Ano e Esfera seguem com redação própria a
// partir da Lei do SNUC (9.985/2000), que o Doc não revisou.
export const UC_BIG_NUMBER_INFO: Record<UcBigNumberKey, ReactNode> = {
  area: "Área total da Unidade de Conservação, em hectares, segundo o Cadastro Nacional de Unidades de Conservação (CNUC). Uma mesma UC pode abranger vários municípios.",
  ano: "Ano do ato legal que criou a Unidade de Conservação.",
  grupo: UC_GRUPO_INFO,
  categoria: UC_CATEGORIA_INFO,
  esfera:
    "Nível de governo responsável pela Unidade de Conservação: federal, estadual ou municipal.",
  biomas: UC_BIOMAS_INFO,
};

export const UC_CARD_TITLES = {
  mapa: "Delimitação territorial da Unidade de Conservação",
  instrumentos: "Instrumentos de Gestão",
  populacao: "População residente na Unidade de Conservação",
} as const;

export const UC_CARD_INFO: Record<keyof typeof UC_CARD_TITLES, ReactNode> = {
  mapa: UC_MAPA_INFO,
  instrumentos: UC_INSTRUMENTOS_INFO,
  populacao:
    "Número de pessoas que viviam dentro dos limites da Unidade de Conservação, conforme o Censo Demográfico de 2022 (IBGE). A população residente total inclui as pessoas indígenas e quilombolas.",
};

// Dica de uso na tela cheia do mapa.
export const UC_MAPA_HINT =
  "Arraste para mover o mapa e use a roda do mouse ou dois dedos para aproximar";

export const UC_NOTICES = {
  // UC fora do shapefile do CNUC (quase todas marinhas, como o Atol das Rocas).
  mapa: "O contorno desta Unidade de Conservação não está disponível.",
  mapaFalhou: "Mapa indisponível: não foi possível carregá-lo.",
  populacao: "Sem dado de população para esta UC.",
  nenhuma: "Nenhuma Unidade de Conservação encontrada.",
} as const;
