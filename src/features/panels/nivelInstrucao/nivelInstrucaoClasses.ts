import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Teto da última classe: um percentual não passa de 100%.
const MAX_PCT = 100;

/**
 * Classes do mapa "Percentual de adultos com ensino superior completo" do
 * protótipo (`NI_TAB.superior.cl`), para o `PanelMap` com
 * `indicator="valores"`. O `pct` do mapa chega com uma casa; com a semântica
 * do QGIS (1ª classe fechada; as outras abertas embaixo e fechadas em cima),
 * 5,0 fica em "Até 5%" e 5,1 na seguinte. INTENTIONAL: o tom mais escuro é o
 * menor percentual, ao contrário do analfabetismo: aqui menos é pior.
 *
 * @example NIVEL_SUPERIOR_MAP_CLASSES[3].label // "Acima de 15%"
 */
export const NIVEL_SUPERIOR_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 5, label: "Até 5%", color: "#943D0C" },
  { lower: 5, upper: 10, label: "5,1% a 10%", color: "#DD7402" },
  { lower: 10, upper: 15, label: "10,1% a 15%", color: "#FFBE20" },
  { lower: 15, upper: MAX_PCT, label: "Acima de 15%", color: "#FFD65A" },
];
