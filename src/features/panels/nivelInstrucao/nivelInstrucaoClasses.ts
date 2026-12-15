import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";

// Teto da última classe: um percentual não passa de 100%.
const MAX_PCT = 100;

// Os quatro tons do Figma, do mais escuro ao mais claro.
const ESCURO = "#943D0C";
const LARANJA = "#DD7402";
const AMARELO = "#FFBE20";
const CLARO = "#FFD65A";

/**
 * Classes do mapa "Percentual de adultos …" de cada etapa, do protótipo
 * (`NI_TAB.*.cl`) e do Figma, para o `PanelMap` com `indicator="valores"`. O
 * `pct` do mapa chega com uma casa; com a semântica do QGIS (1ª classe
 * fechada; as outras abertas embaixo e fechadas em cima), 5,0 fica em "≤ 5%"
 * e 5,1 na seguinte.
 *
 * INTENTIONAL: em Fundamental, Médio e Superior o tom mais escuro é o menor
 * percentual, ao contrário do analfabetismo: nessas etapas menos é pior. Sem
 * Instrução inverte (escuro = maior percentual), como o analfabetismo: nela
 * mais é pior.
 *
 * Feedback do nível de instrução (12/2026), Mapa 1: "≤" e ">" no lugar de
 * "Até" e "Acima de".
 *
 * @example NIVEL_MAP_CLASSES.sup[3].label // "> 15%"
 */
export const NIVEL_MAP_CLASSES: Record<NivelKey, readonly QgisClass[]> = {
  sem: [
    { lower: 0, upper: 30, label: "≤ 30%", color: CLARO },
    { lower: 30, upper: 45, label: "30,1% a 45%", color: AMARELO },
    { lower: 45, upper: 60, label: "45,1% a 60%", color: LARANJA },
    { lower: 60, upper: MAX_PCT, label: "> 60%", color: ESCURO },
  ],
  fund: [
    { lower: 0, upper: 10, label: "≤ 10%", color: ESCURO },
    { lower: 10, upper: 15, label: "10,1% a 15%", color: LARANJA },
    { lower: 15, upper: 20, label: "15,1% a 20%", color: AMARELO },
    { lower: 20, upper: MAX_PCT, label: "> 20%", color: CLARO },
  ],
  medio: [
    { lower: 0, upper: 15, label: "≤ 15%", color: ESCURO },
    { lower: 15, upper: 20, label: "15,1% a 20%", color: LARANJA },
    { lower: 20, upper: 30, label: "20,1% a 30%", color: AMARELO },
    { lower: 30, upper: MAX_PCT, label: "> 30%", color: CLARO },
  ],
  sup: [
    { lower: 0, upper: 5, label: "≤ 5%", color: ESCURO },
    { lower: 5, upper: 10, label: "5,1% a 10%", color: LARANJA },
    { lower: 10, upper: 15, label: "10,1% a 15%", color: AMARELO },
    { lower: 15, upper: MAX_PCT, label: "> 15%", color: CLARO },
  ],
};
