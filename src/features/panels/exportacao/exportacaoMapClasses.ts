import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Classes dos dois mapas da exportação (destino por país e origem por
 * município): as faixas do Power BI e as cores da camada "Legenda" do Figma.
 * Semântica do QGIS: a 1ª fechada nos dois lados, as outras abertas embaixo.
 * A última vai até 15 Bi, como no Power BI.
 *
 * @example EXPORTACAO_MAP_CLASSES[3].label // "1 Mi – 100 Mi"
 */
export const EXPORTACAO_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 1e4, label: "0 – 10 mil", color: "#FFF7ED" },
  { lower: 1e4, upper: 5e5, label: "10 mil – 500 mil", color: "#FCD9AC" },
  { lower: 5e5, upper: 1e6, label: "500 mil – 1 Mi", color: "#F79339" },
  { lower: 1e6, upper: 1e8, label: "1 Mi – 100 Mi", color: "#E65E10" },
  { lower: 1e8, upper: 5e8, label: "100 Mi – 500 Mi", color: "#BE4610" },
  { lower: 5e8, upper: 1e9, label: "500 Mi – 1 Bi", color: "#7A3014" },
  { lower: 1e9, upper: 1.5e10, label: "1 Bi – 15 Bi", color: "#421608" },
];
