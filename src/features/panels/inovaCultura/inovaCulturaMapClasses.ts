import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Cores das faixas dos mapas do Inova Cultura, copiadas dos frames "Inova
// Cultura" do Figma: a escala vai do creme ao vinho, do menor para o maior valor.
export type InovaMapClass = { label: string; color: string; max: number };

export const INOVA_INSCRITOS_CLASSES: readonly InovaMapClass[] = [
  { label: "1 a 5", color: "#EBCDBD", max: 5 },
  { label: "6 a 10", color: "#DEAB93", max: 10 },
  { label: "11 a 25", color: "#C66449", max: 25 },
  { label: "26 a 50", color: "#993F35", max: 50 },
  { label: "> 50", color: "#512522", max: Infinity },
];

// Teto da faixa de cima no mapa: muito acima de qualquer UF (a maior é a BA,
// com 56 inscritos). WHY não Infinity: o limite vai para a expressão de cor
// do MapLibre, que é JSON.
export const TETO_DO_MAPA = 1e9;

/**
 * Faixas no formato do PanelMap, na semântica do QGIS: a 1ª fechada nos dois
 * lados, as demais abertas embaixo, cada uma começando no máximo da anterior.
 * WHY a 1ª começa em 1: a UF com 0 projetos não cai em faixa nenhuma, fica com
 * o fundo neutro das UFs sem dado e fora das contagens da legenda; o tooltip
 * continua mostrando 0.
 *
 * @example inovaQgisClasses(INOVA_INSCRITOS_CLASSES)[0] // { lower: 1, upper: 5, label: "1 a 5", color: "#EBCDBD" }
 */
export const inovaQgisClasses = (
  classes: readonly InovaMapClass[],
): QgisClass[] =>
  classes.map((classe, index) => ({
    lower: index === 0 ? 1 : classes[index - 1].max,
    upper: Number.isFinite(classe.max) ? classe.max : TETO_DO_MAPA,
    label: classe.label,
    color: classe.color,
  }));
