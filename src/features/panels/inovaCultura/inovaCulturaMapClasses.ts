import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { NO_DATA_COLOR } from "@/features/panelMap/qgisPaint";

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

// A UF com 0 projetos tem faixa própria, no cinza neutro do mapa, para a
// legenda dizer "Nenhum (n)" em vez de contá-la em "Sem dado" (revisão do PR).
const NENHUM: InovaMapClass = { label: "Nenhum", color: NO_DATA_COLOR, max: 0 };

/**
 * Faixas no formato do PanelMap, na semântica do QGIS: a 1ª fechada nos dois
 * lados, as demais abertas embaixo, cada uma começando no máximo da anterior.
 * A faixa "Nenhum" (só o 0) entra apenas quando alguma UF tem 0; sem ela, a 1ª
 * faixa começa em 1.
 *
 * @example inovaQgisClasses(INOVA_INSCRITOS_CLASSES, [0, 3])[0] // { lower: 0, upper: 0, label: "Nenhum", color: "#d9d9d9" }
 */
export const inovaQgisClasses = (
  classes: readonly InovaMapClass[],
  valores: Iterable<number>,
): QgisClass[] => {
  const visiveis = [...valores].includes(0) ? [NENHUM, ...classes] : classes;

  return visiveis.map((classe, index) => ({
    lower: index === 0 ? Math.min(1, classe.max) : visiveis[index - 1].max,
    upper: Number.isFinite(classe.max) ? classe.max : TETO_DO_MAPA,
    label: classe.label,
    color: classe.color,
  }));
};
