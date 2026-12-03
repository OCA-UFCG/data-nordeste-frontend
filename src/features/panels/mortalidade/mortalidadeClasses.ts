import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Os limites do Power BI (`/data-panel/mortalidade`), que o painel substitui:
// a legenda de lá vem de uma coluna calculada no modelo do Power BI, não do
// banco. Conferido em 02/12/2026 com o mapa de cada ano e área (45 mil
// municípios): abaixo de 19 é Baixo, de 19 a 50 é Médio (50 inclusive) e
// acima de 50 é Alto. Os rótulos do Power BI ("Baixo (0 a 19)", "Médio (20 a
// 49)", "Alto (> 49)") arredondam esses limites; vale o que ele pinta. O Figma
// e o protótipo têm só os nomes. As cores são as do Figma.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
// Não há taxa exatamente 19 nos dados; as de 50 (4 em 80, Rio Vermelho-MG,
// 2025) ficam em Médio, como lá. A última fica aberta: um município pequeno
// chega a 111 por mil (Parari-PB, 2 óbitos em 18 nascidos, 2025).
export const MORTALIDADE_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 19, label: "Baixo", color: "#FFC8CC" },
  { lower: 19, upper: 50, label: "Médio", color: "#FD6C76" },
  {
    lower: 50,
    upper: Number.MAX_SAFE_INTEGER,
    label: "Alto",
    color: "#BF1621",
  },
];
