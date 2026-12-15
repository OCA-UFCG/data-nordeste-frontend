import type { FneVisao } from "@/features/panels/fne/fneFilters";
import type { FneChartKey } from "@/features/panels/fne/fneChartRows";

export type FneTextCard = FneChartKey | "total" | "ranking";

// Títulos do Figma, aba por aba.
export const FNE_CARD_TITLES: Record<FneVisao, Record<FneTextCard, string>> = {
  quantidade: {
    total: "Total de contratações",
    ranking: "20 municípios com mais operações de financiamento do FNE",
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
    ranking:
      "20 municípios com maior valor total de operações de financiamento do FNE",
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

export const FNE_NO_CONTRACTS = "Sem contratações neste recorte.";
