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

// Texto do "i" de cada card, aba por aba: doc "Texto base (i) painéis 2.0"
// do time de dados (seções 30 e 31, FNE).
export const FNE_CARD_INFO: Record<FneVisao, Record<FneTextCard, string>> = {
  quantidade: {
    total:
      "Número de operações de crédito realizadas pelo Banco do Nordeste com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), no território e no ano selecionados. O FNE é um instrumento de desenvolvimento regional que oferece crédito com condições diferenciadas a empreendedores, empresas e produtores rurais para financiar atividades produtivas na área de atuação da Sudene.",
    ranking:
      "Ranking dos 20 municípios com mais operações de financiamento do FNE no território e no ano selecionados. Para cada município, a tabela mostra o total de contratações e destaca um setor, uma finalidade e um programa, com a quantidade de operações correspondente.",
    setores:
      "Número de operações de financiamento contratadas com recursos do FNE, acumulado no ano selecionado e distribuído por setor no território de referência.",
    portes:
      "Participação de cada categoria de porte empresarial no total de operações de financiamento do FNE, no território e no ano selecionados.",
    estados:
      "Número de operações de financiamento contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE) em cada estado, considerando o território e o ano selecionados. No recorte da Sudene, a contagem inclui apenas as operações nos municípios abrangidos por sua área de atuação.",
    semiarido:
      "Número de operações de financiamento do FNE em municípios situados dentro e fora do Semiárido, no território e no ano selecionados.",
    portesPopulacionais:
      "Número de operações de financiamento do FNE por faixa de população dos municípios. O indicador permite comparar as contratações entre municípios de diferentes tamanhos no território e no ano selecionados.",
    tipologias:
      "Número de operações de financiamento do FNE por categoria da Política Nacional de Desenvolvimento Regional (PNDR). A tipologia agrupa os territórios segundo critérios de renda e dinamismo econômico da Política.",
    rides:
      "Número de operações de financiamento do FNE nos municípios que integram cada Região Integrada de Desenvolvimento (RIDE) e nos municípios fora dessas regiões. Uma RIDE reúne municípios de diferentes unidades da Federação para articular ações de desenvolvimento regional.",
  },
  valor: {
    total:
      "Soma dos valores das operações de crédito contratadas com recursos do Fundo Constitucional de Financiamento do Nordeste (FNE), no ano e no recorte territorial selecionados. O FNE oferece crédito para financiar atividades produtivas e apoiar o desenvolvimento econômico e social na área de atuação da Sudene.",
    ranking:
      "Ranking dos 20 municípios com os maiores valores contratados com recursos do FNE, no território e no ano selecionados. Para cada município, a tabela mostra o valor total contratado e destaca um setor, uma finalidade e um programa, com o valor correspondente.",
    setores:
      "Soma, em reais, dos valores das operações de crédito contratadas com recursos do FNE em cada setor, no território e no ano selecionados.",
    portes:
      "Participação de cada categoria de porte empresarial no valor total das operações de crédito do FNE, no território e no ano selecionados.",
    estados:
      "Soma, em reais, dos valores das operações de crédito do FNE contratadas em cada estado no ano selecionado. No recorte da Sudene, o total de cada estado considera apenas as operações nos municípios abrangidos pela área de atuação da instituição.",
    semiarido:
      "Valor total, em reais, das operações de crédito do FNE contratadas em municípios situados dentro e fora do Semiárido, no território e no ano selecionados.",
    portesPopulacionais:
      "Valor total, em reais, das operações de crédito do FNE por faixa de população dos municípios. Permite comparar os montantes contratados por municípios de diferentes tamanhos no recorte selecionado.",
    tipologias:
      "Valor total, em reais, das operações de crédito do FNE por categoria da Política Nacional de Desenvolvimento Regional (PNDR). A tipologia agrupa os territórios segundo critérios de renda e dinamismo econômico.",
    rides:
      "Valor total, em reais, das operações de crédito do FNE nos municípios que integram cada Região Integrada de Desenvolvimento (RIDE) e nos municípios fora dessas regiões. Uma RIDE reúne municípios de diferentes estados para articular ações de desenvolvimento regional.",
  },
};

export const FNE_NO_CONTRACTS = "Sem contratações neste recorte.";
