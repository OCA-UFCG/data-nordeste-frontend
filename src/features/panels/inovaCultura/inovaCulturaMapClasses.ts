import type { QgisClass } from "@/features/panelMap/geodataTypes";

// Cores das faixas dos mapas do Inova Cultura, copiadas dos frames "Inova
// Cultura" do Figma: a escala vai do creme ao vinho, do menor para o maior valor.
export type InovaMapClass = { label: string; color: string; max: number };

// A faixa "Nenhum" (max 0) existe para o zero ter cor própria, separada de 1.
export const INOVA_INSCRITOS_CLASSES: readonly InovaMapClass[] = [
  { label: "Nenhum", color: "#FBF5F1", max: 0 },
  { label: "1 a 5", color: "#EBCDBD", max: 5 },
  { label: "6 a 10", color: "#DEAB93", max: 10 },
  { label: "11 a 25", color: "#C66449", max: 25 },
  { label: "26 a 50", color: "#993F35", max: 50 },
  { label: "> 50", color: "#512522", max: Infinity },
];

export const INOVA_SELECIONADOS_CLASSES: readonly InovaMapClass[] = [
  { label: "Nenhum", color: "#FBF5F1", max: 0 },
  { label: "1", color: "#DEAB93", max: 1 },
  { label: "2", color: "#C66449", max: 2 },
  { label: "≥ 3", color: "#7B3531", max: Infinity },
];

// IMPORTANT: as cores escuras recebem rótulo branco; sem esta lista o texto
// da legenda some sobre o vinho.
export const INOVA_FILL_ESCURO: ReadonlySet<string> = new Set([
  "#512522",
  "#7B3531",
  "#993F35",
  "#C66449",
]);

/**
 * Faixa de um valor: a primeira cujo máximo o alcança. O último máximo é
 * infinito, então sempre há faixa.
 *
 * @example classeInova(INOVA_SELECIONADOS_CLASSES, 2).label // "2"
 */
export const classeInova = (
  classes: readonly InovaMapClass[],
  value: number,
): InovaMapClass =>
  classes.find((classe) => value <= classe.max) ?? classes[classes.length - 1];

/**
 * Faixas da legenda. A faixa "Nenhum" só aparece se algum valor é zero: uma
 * legenda com cor sem nenhum município na faixa só confunde.
 *
 * @example legendaInova(INOVA_SELECIONADOS_CLASSES, [0, 2]).length // 3
 */
export const legendaInova = (
  classes: readonly InovaMapClass[],
  valores: readonly number[],
): InovaMapClass[] => {
  const temZero = valores.includes(0);

  return classes.filter((classe) => classe.max !== 0 || temZero);
};

// Teto da faixa de cima no mapa: muito acima de qualquer UF (a maior é a BA,
// com 56 inscritos). WHY não Infinity: o limite vai para a expressão de cor
// do MapLibre, que é JSON.
export const TETO_DO_MAPA = 1e9;

/**
 * Faixas da legenda (`legendaInova`) no formato do PanelMap, na semântica do
 * QGIS: a 1ª fechada nos dois lados, as demais abertas embaixo, cada uma
 * começando no máximo da anterior.
 *
 * @example inovaQgisClasses(INOVA_INSCRITOS_CLASSES, [3, 56])[0] // { lower: 0, upper: 5, label: "1 a 5", color: "#EBCDBD" }
 */
export const inovaQgisClasses = (
  classes: readonly InovaMapClass[],
  valores: readonly number[],
): QgisClass[] =>
  legendaInova(classes, valores).map((classe, index, visiveis) => ({
    lower: index === 0 ? Math.min(0, classe.max) : visiveis[index - 1].max,
    upper: Number.isFinite(classe.max) ? classe.max : TETO_DO_MAPA,
    label: classe.label,
    color: classe.color,
  }));
