import type { QgisClass } from "@/features/panelMap/geodataTypes";

// O mapa recebe coberturas de até 1.400% (vacinação de quem mora em outro
// município, INC-5 do inventário do banco); a última classe precisa de um teto
// finito, porque o limite vira literal na expressão do MapLibre.
const SEM_TETO = 100_000;

/**
 * Classes do mapa "Cobertura vacinal" do Figma "Imunização · desktop", para o
 * `PanelMap` com `indicator="valores"`. As coberturas chegam com uma casa
 * decimal; com a semântica do QGIS (1ª classe fechada; as outras abertas
 * embaixo e fechadas em cima), 50,0 fica em "Até 50%" e 50,1 na seguinte.
 * INTENTIONAL: o Figma tem "≤ 50%", "51 a 70%", … e "Mais de 111%", que deixam
 * buracos (50,5% e 110,5% não cabem em nenhuma); os rótulos fecham as faixas
 * nos décimos. Feedback dos painéis (12/2026): "> 110%" no lugar de "Mais de
 * 110%".
 *
 * @example IMUNIZACAO_MAP_CLASSES[4].label // "> 110%"
 */
export const IMUNIZACAO_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 50, label: "Até 50%", color: "#FFC8CC" },
  { lower: 50, upper: 70, label: "50,1% a 70%", color: "#FFA2A8" },
  { lower: 70, upper: 90, label: "70,1% a 90%", color: "#FD6C76" },
  { lower: 90, upper: 110, label: "90,1% a 110%", color: "#F53E4A" },
  { lower: 110, upper: SEM_TETO, label: "> 110%", color: "#BF1621" },
];
