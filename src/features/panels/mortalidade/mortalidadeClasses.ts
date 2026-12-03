import type { QgisClass } from "@/features/panelMap/geodataTypes";

// IMPORTANT: os limites do QGIS do Drive (10MortalidadeInf.qgz): Baixo até
// 19,99, Médio de 19,99 a 49 (49 inclusive) e Alto acima de 49. Decisão do
// time em 03/12/2026 de seguir o Drive, não o Power BI
// (`/data-panel/mortalidade`), que pinta com corte em 19 e põe 50 em Médio.
// Com os cortes do Power BI, 40 municípios do Nordeste com taxa entre 19 e
// 19,99 ficavam Médio em 2025, e 1 a 5 por ano entre 49 e 50 (ex.: Pilões-RN,
// 50, 2021; Rio Vermelho-MG, 50, Sudene 2025) ficavam Médio em vez de Alto.
// A taxa não é arredondada; nenhum município cai entre 19,99 e 20 hoje.
// INTENTIONAL: o texto do ⓘ do mapa ("menos de 20", "20 a 49", "50 ou mais")
// fica como está, por decisão do time; o mapa é que segue o Drive.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
// A última fica aberta: um município pequeno chega a 111 por mil (Parari-PB,
// 2 óbitos em 18 nascidos, 2025). As cores são as do Figma.
export const MORTALIDADE_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 19.99, label: "Baixo", color: "#FFC8CC" },
  { lower: 19.99, upper: 49, label: "Médio", color: "#FD6C76" },
  {
    lower: 49,
    upper: Number.MAX_SAFE_INTEGER,
    label: "Alto",
    color: "#BF1621",
  },
];
