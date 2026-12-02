import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

export const UC_TITLE = "Unidades de Conservação";
export const UC_MACROTHEME = "Meio Ambiente";
export const UC_ICON: ProtoIconName = "ecoLeaf";
export const UC_FILTER_LABEL = "Unidade de Conservação";

// Vai na imagem baixada de cada card. A aba não tem a linha "Fonte dos dados"
// (decisão do time de 30/11/2026); o texto é o da linha do Figma.
export const UC_CARD_SOURCE =
  "Cadastro Nacional de Unidades de Conservação (CNUC, 2025) e Censo Demográfico do IBGE (2022)";

export const UC_BIG_NUMBER_TITLES = {
  area: "Área (ha)",
  ano: "Ano de criação",
  grupo: "Grupo de Unidade de Conservação",
  categoria: "Categoria de Unidade de Conservação",
  esfera: "Esfera administrativa",
  biomas: "Bioma(s)",
} as const;

export type UcBigNumberKey = keyof typeof UC_BIG_NUMBER_TITLES;

// IMPORTANT: redação própria a partir da Lei do SNUC (9.985/2000), à espera
// da revisão do time: o "Texto base (i) painéis 2.0" não cobre esta aba.
export const UC_BIG_NUMBER_INFO: Record<UcBigNumberKey, string> = {
  area: "Área total da Unidade de Conservação, em hectares, segundo o Cadastro Nacional de Unidades de Conservação (CNUC). Uma mesma UC pode abranger vários municípios.",
  ano: "Ano do ato legal que criou a Unidade de Conservação.",
  grupo:
    "O Sistema Nacional de Unidades de Conservação (Lei nº 9.985/2000) divide as UCs em dois grupos: Proteção Integral, que só admite o uso indireto dos recursos naturais, e Uso Sustentável, que concilia a conservação com o uso de parte desses recursos.",
  categoria:
    "Tipo de Unidade de Conservação definido pela Lei nº 9.985/2000, como Parque, Área de Proteção Ambiental ou Reserva Particular do Patrimônio Natural. A categoria define o que é permitido dentro da área.",
  esfera:
    "Nível de governo responsável pela Unidade de Conservação: federal, estadual ou municipal.",
  biomas:
    "Bioma ou biomas em que a Unidade de Conservação está, segundo o CNUC.",
};

export const UC_CARD_TITLES = {
  mapa: "Delimitação territorial da Unidade de Conservação",
  instrumentos: "Instrumentos de Gestão",
  populacao: "População",
} as const;

export const UC_CARD_INFO: Record<keyof typeof UC_CARD_TITLES, string> = {
  mapa: "Limites da Unidade de Conservação no território, segundo o CNUC.",
  instrumentos:
    "Documentos que orientam a gestão da Unidade de Conservação: a participação em programas, mosaicos ou títulos internacionais (como Sítio Ramsar), o plano de manejo, o ato legal de criação e a formação do conselho gestor. “Sem informação” indica que o CNUC não traz o dado.",
  populacao:
    "Pessoas residentes dentro dos limites da Unidade de Conservação no Censo Demográfico de 2022 (IBGE): o total e as populações indígena e quilombola.",
};

export const UC_NOTICES = {
  mapa: "O contorno das Unidades de Conservação ainda não está disponível.",
  populacao: "Sem dado de população para esta UC.",
  nenhuma: "Nenhuma Unidade de Conservação encontrada.",
} as const;
