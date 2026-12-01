import type { ColumnChartLook } from "@/features/panels/columnChart";
import type { HBarChartLook } from "@/features/panels/hbarChart";

// Medidas do Figma. Desktop ("Linha B · Série temporal"): colunas de 64 px com
// o valor em branco no topo, eixo só com 0, 10 e 20 e sem grade; um ano acima
// de 20 volta o eixo automático. Mobile ("Caixa · Série temporal", 393 px):
// colunas de 36 px, valor e anos a 9,5 px e eixo de 16 px; com 12 px, o valor
// enchia a coluna e encostava no vizinho.
export const MORTALIDADE_SERIE_LOOK: ColumnChartLook = {
  columnWidth: 64,
  ticks: [0, 10, 20],
  hideGrid: true,
  valuesInside: true,
  narrow: {
    columnWidth: 36,
    valueFontSize: 9.5,
    groupFontSize: 9.5,
    valueAxisWidth: 20,
  },
};

// Desktop ("Caixa · Óbitos por estado"): colunas de 40 px, sem eixo de valores
// nem grade, rótulo de 12 px acima. Mobile: colunas de 24 px e rótulos de 9 px;
// com 12 px, "2,3 mil" (~39 px) passava do vão de cada estado (~36 px) e
// invadia o vizinho.
export const MORTALIDADE_ESTADOS_LOOK: ColumnChartLook = {
  columnWidth: 40,
  hideValueAxis: true,
  hideGrid: true,
  valueFontSize: 12,
  narrow: { columnWidth: 24, valueFontSize: 9, groupFontSize: 9 },
};

// Desktop ("Caixa · 5 municípios"): nomes em 150 px, barras de 20 px com ~54 px
// entre linhas, a maior barra até o fim e o valor sem negrito. Mobile: linhas
// de 30 px com 8 px entre elas (38 px de passo, não 50), nomes em 112 px,
// textos de 11 px e nome longo em duas linhas ("Cedro de São João" / "(SE)").
export const MORTALIDADE_RANKING_LABEL_WIDTH = { wide: 150, narrow: 112 };

export const MORTALIDADE_RANKING_LOOK: HBarChartLook = {
  rowHeight: 50,
  barHeight: 20,
  fitHighest: true,
  valueWeight: 400,
  narrow: { rowHeight: 38, fontSize: 11, wrapLabels: true },
};
