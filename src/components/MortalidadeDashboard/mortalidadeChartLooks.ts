import type { ColumnChartLook } from "@/features/panels/columnChart";

// Série (7 anos): no celular, valores e anos a 11 px para "15,57" não encostar
// no vizinho. No desktop, o desenho padrão dos painéis.
export const MORTALIDADE_SERIE_LOOK: ColumnChartLook = {
  narrow: { valueFontSize: 11, groupFontSize: 11 },
};

// Óbitos por estado (até 11 UFs): cada coluna já mostra o valor, então o eixo
// de valores (e a grade, `showGrid={false}` no card) sai e as colunas ganham
// o espaço dele. Rótulo de 12 px; no
// celular, 9 px, porque com 12 px "2,3 mil" (~39 px) passava do vão de cada
// estado (~36 px) e invadia o vizinho.
export const MORTALIDADE_ESTADOS_LOOK: ColumnChartLook = {
  hideValueAxis: true,
  valueFontSize: 12,
  narrow: { valueFontSize: 9, groupFontSize: 9 },
};

// Top 5: nomes de município em 150 px (112 no celular), quebrando em duas
// linhas no `ProtoHBarChart` (`wrapLabels`) para a UF não sumir no corte.
export const MORTALIDADE_RANKING_LABEL_WIDTH = { wide: 150, narrow: 112 };
