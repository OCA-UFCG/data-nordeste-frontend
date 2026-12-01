import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Classes do mapa "Percentual de domicílios com coleta de lixo" do Figma
 * "Destino do lixo · desktop" (as mesmas faixas do Power BI: 0%, 0 - 25%,
 * 25 - 50%, 50 - 75% e > 75%), para o `PanelMap` com `indicator="valores"`.
 * Semântica do QGIS: a 1ª fechada nos dois lados (o 0% exato; um município em
 * 2010, nenhum em 2022), as outras abertas embaixo e fechadas em cima; os
 * percentuais chegam com uma casa, então os rótulos fecham as faixas nos
 * décimos ("25,1% a 50%"), como na imunização.
 *
 * @example LIXO_MAP_CLASSES[4].label // "Mais de 75%"
 */
export const LIXO_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0%", color: "#EAF1FF" },
  { lower: 0, upper: 25, label: "0,1% a 25%", color: "#A7C5FF" },
  { lower: 25, upper: 50, label: "25,1% a 50%", color: "#769FFF" },
  { lower: 50, upper: 75, label: "50,1% a 75%", color: "#3F6EFF" },
  { lower: 75, upper: 100, label: "Mais de 75%", color: "#0625AC" },
];
