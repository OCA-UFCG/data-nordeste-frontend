import type { AlfabetizacaoGrupoId } from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import type { QgisClass } from "@/features/panelMap/geodataTypes";

/**
 * Classes do mapa "Taxa de alfabetização" do Figma quilombola, para o
 * `PanelMap` com `indicator="valores"`.
 * Os limites são os do QGIS do Drive (4AlfQuilomb.qgz: 0,649 / 0,799 / 0,899).
 * O mapa recebe a taxa com duas casas, como o Drive: com a semântica do QGIS
 * (1ª classe fechada; as outras abertas embaixo e fechadas em cima), 64,90 cai
 * em "0,1% a 64,9%" e 64,94 na classe seguinte.
 * "> 90%" é o rótulo pedido no feedback dos painéis (12/2026), no lugar do
 * "90% ou mais" de antes. WARNING: os limites continuam os do QGIS, então uma
 * taxa entre 89,91% e 90,0% também cai nessa classe; o rótulo é o da equipe.
 * Município sem a população do painel fica "Sem dados" (`mapNoDataLabel`).
 */
const QUILOMBOLA_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0%", color: "#FFD65A" },
  { lower: 0, upper: 64.9, label: "0,1% a 64,9%", color: "#F99C07" },
  { lower: 64.9, upper: 79.9, label: "65% a 79,9%", color: "#B75006" },
  { lower: 79.9, upper: 89.9, label: "80% a 89,9%", color: "#7A330D" },
  { lower: 89.9, upper: 100, label: "> 90%", color: "#461902" },
];

// IMPORTANT: os limites do QGIS do Drive, que o Power BI e o Figma indígenas
// também usam: 65, 80 e 90 fecham a classe de baixo (Bom Lugar-MA, 80,00% em
// 2022, é "65,01% a 80%"; Banzaê-BA, 80,05%, já é "80,01% a 90%"). Com as faixas do quilombola, 57 municípios mudavam
// de cor em 2022. Mesma semântica do QGIS: abertas embaixo, fechadas em cima.
// "> 90%" é o rótulo do feedback dos painéis (12/2026), no lugar de "Mais de
// 90%". Aqui ele é exato: 90,00% fica na classe de baixo.
const INDIGENA_MAP_CLASSES: readonly QgisClass[] = [
  { lower: 0, upper: 0, label: "0%", color: "#FFD65A" },
  { lower: 0, upper: 65, label: "0,1% a 65%", color: "#F99C07" },
  { lower: 65, upper: 80, label: "65,01% a 80%", color: "#B75006" },
  { lower: 80, upper: 90, label: "80,01% a 90%", color: "#7A330D" },
  { lower: 90, upper: 100, label: "> 90%", color: "#461902" },
];

/**
 * Classes do mapa de cada população.
 *
 * @example ALFABETIZACAO_MAP_CLASSES.indigena[2].label // "65,01% a 80%"
 */
export const ALFABETIZACAO_MAP_CLASSES: Record<
  AlfabetizacaoGrupoId,
  readonly QgisClass[]
> = { quilombola: QUILOMBOLA_MAP_CLASSES, indigena: INDIGENA_MAP_CLASSES };
