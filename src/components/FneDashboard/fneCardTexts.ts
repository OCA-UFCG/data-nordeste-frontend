import type { FneVisao } from "@/features/panels/fne/fneFilters";
import type { FneChartKey } from "@/features/panels/fne/fneChartRows";

export type FneTextCard = FneChartKey | "total" | "ranking";

// Títulos do Figma, aba por aba.
export const FNE_CARD_TITLES: Record<FneVisao, Record<FneTextCard, string>> = {
  quantidade: {
    total: "Total de contratações",
    ranking: "Top 20 municípios destaque em contratações",
    setores: "Acumulado de contratações por tipo de setor",
    portes: "Percentual de contratações por porte empresarial",
    estados: "Contratações por estado",
    semiarido: "Contratações por inserção no semiárido",
    portesPopulacionais: "Contratações por porte populacional",
    tipologias: "Contratações por tipologia PNDR",
    rides: "Contratações por RIDE",
  },
  valor: {
    total: "Total de contratações (R$)",
    ranking: "Top 20 municípios destaque em contratações",
    setores: "Valor acumulado de contratações por tipo de setor",
    portes: "Percentual de contratações por porte empresarial",
    estados: "Valor de contratações por estado",
    semiarido: "Valor de contratações por inserção no semiárido",
    portesPopulacionais: "Valor de contratações por porte populacional",
    tipologias: "Valor de contratações por tipologia PNDR",
    rides: "Valor de contratações por RIDE",
  },
};

// Rótulo do número no tooltip.
export const FNE_VALUE_LABELS: Record<FneVisao, string> = {
  quantidade: "Contratações",
  valor: "Valor contratado",
};

// Texto do "i" de cada card; vale para as duas abas.
export const FNE_CARD_INFO: Record<FneTextCard, string> = {
  total:
    "Soma das contratações do FNE no recorte e no ano escolhidos: a quantidade na aba Quantidade e o valor, em reais, na aba Valor.",
  ranking:
    "Os 20 municípios com mais contratações no recorte. Em “Destaque para”, a combinação de setor, finalidade e programa que mais pesa no município e quanto ela soma.",
  setores:
    "Contratações acumuladas no ano por tipo de setor da atividade financiada.",
  portes:
    "Parte das contratações de cada porte do beneficiário (mini, micro, pequeno, médio e grande), conforme a classificação do Banco do Nordeste.",
  estados: "Contratações do ano em cada estado da área de atuação da Sudene.",
  semiarido:
    "Contratações em municípios dentro e fora do Semiárido, pela delimitação de 2021.",
  portesPopulacionais:
    "Contratações por porte populacional do município (pequeno, médio ou grande).",
  tipologias:
    "Contratações por tipologia da Política Nacional de Desenvolvimento Regional (PNDR), que combina a renda e o dinamismo do município.",
  rides:
    "Contratações nas Regiões Integradas de Desenvolvimento (RIDEs). Municípios de regiões metropolitanas, que não são RIDE, contam em “Fora de RIDE”.",
};

export const FNE_NO_CONTRACTS = "Sem contratações neste recorte.";
