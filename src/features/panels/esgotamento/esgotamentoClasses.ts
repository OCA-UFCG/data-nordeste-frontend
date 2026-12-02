import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Faixas do mapa do Figma, em % de domicílios ligados à rede geral ou pluvial.
// Semântica do QGIS: a 1ª fechada nos dois lados (só o 0% exato), as demais
// abertas embaixo; a última vai até 100.
export const ESGOTAMENTO_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0%", color: "#EAF1FF" },
  { lower: 0, upper: 25, label: "0 a 25%", color: "#A7C5FF" },
  { lower: 25, upper: 50, label: "25 a 50%", color: "#769FFF" },
  { lower: 50, upper: 75, label: "50 a 75%", color: "#3F6EFF" },
  { lower: 75, upper: 100, label: "Mais de 75%", color: "#0625AC" },
];
