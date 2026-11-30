import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Classes do mapa "Taxa de alfabetização" dos Figmas de alfabetização
 * (quilombola e indígena), para o `PanelMap` com `indicator="valores"`.
 * As taxas chegam com uma casa decimal, então os limites ficam nos décimos:
 * com a semântica do QGIS (1ª classe fechada; as outras abertas embaixo e
 * fechadas em cima), 64,9 cai em "0,1% a 64,9%" e 65,0 na classe seguinte.
 * INTENTIONAL: "90% ou mais" no lugar do "Mais de 90%" do Figma, porque 90,0%
 * entra nessa classe. Município sem a população do painel fica "Sem dado".
 *
 * @example ALFABETIZACAO_MAP_CLASSES[0].label // "0%"
 */
export const ALFABETIZACAO_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0%", color: "#FFD65A" },
  { lower: 0, upper: 64.9, label: "0,1% a 64,9%", color: "#F99C07" },
  { lower: 64.9, upper: 79.9, label: "65% a 79,9%", color: "#B75006" },
  { lower: 79.9, upper: 89.9, label: "80% a 89,9%", color: "#7A330D" },
  { lower: 89.9, upper: 100, label: "90% ou mais", color: "#461902" },
];
