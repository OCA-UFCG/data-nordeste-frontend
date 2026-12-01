import type { QgisClass } from "@/features/panelMap/geodataTypes";

// TODO: limites provisórios. O Figma e o protótipo têm só os rótulos Baixo,
// Médio e Alto, sem números (o mapa deles é ilustrativo). A equipe de dados
// define os definitivos; até lá: abaixo de 10, de 10 a 20 e acima de 20
// óbitos por mil nascidos vivos. As cores são as do Figma.
// Semântica do QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo.
// A última fica aberta: um município pequeno chega a 111 por mil (Parari-PB,
// 2 óbitos em 18 nascidos, 2025).
export const MORTALIDADE_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 10, label: "Baixo", color: "#FFC8CC" },
  { lower: 10, upper: 20, label: "Médio", color: "#FD6C76" },
  {
    lower: 20,
    upper: Number.MAX_SAFE_INTEGER,
    label: "Alto",
    color: "#BF1621",
  },
];
