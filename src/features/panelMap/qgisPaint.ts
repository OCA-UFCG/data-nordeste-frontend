import type { ExpressionSpecification } from "maplibre-gl";

import type {
  ChoroplethIndicator,
  GeodataStyles,
  IndicatorStyle,
  PanelIndicator,
  QgisClass,
  QgisOutline,
} from "@/features/panelMap/geodataTypes";

export const NO_DATA_COLOR = "#d9d9d9";

// WHY: o qgz traz o limite estadual com 0,15 mm de impressão (0,57 px), que não
// aparece na tela; o usuário avisou em 24/11/2026 que os limites dos estados
// não estavam visíveis. A cor do qgz fica, só a espessura ganha um piso.
export const STATE_OUTLINE_MIN_WIDTH_PX = 1.5;

/**
 * Estilo de um indicador com classes. O `valores` só existe depois do
 * `withPanelValues`; sem ele, o erro diz o que falta em vez de quebrar longe.
 * Ex.: `indicatorStyle(styles, "pib").classes` → as classes do pib.qgz.
 */
export function indicatorStyle(
  styles: GeodataStyles,
  indicator: ChoroplethIndicator,
): IndicatorStyle {
  const style = styles.indicators[indicator];

  if (!style) {
    throw new Error(
      `Map indicator "${indicator}" has no style; expected the panel classes applied by withPanelValues before drawing.`,
    );
  }

  return style;
}

/** Nome da propriedade da feição para um ano: `yearField(2023)` → `"v2023"`. */
export function yearField(ano: number): string {
  return `v${ano}`;
}

// INTENTIONAL: semântica do QGIS para graduadas. A 1ª classe é fechada nos dois
// lados; as demais são abertas embaixo. Classe com lower > upper não casa nunca
// — o dado do qgz é reproduzido como veio, não corrigido.
function classContains(
  classes: QgisClass[],
  index: number,
  value: number,
): boolean {
  const { lower, upper } = classes[index];
  const aboveLower = index === 0 ? value >= lower : value > lower;

  return aboveLower && value <= upper;
}

/**
 * Classe que pinta `value`, ou `null` quando não há valor ou nenhuma casa.
 * Ex.: `classForValue(classes, 500000000)` → 1ª classe (borda superior inclusiva).
 */
export function classForValue(
  classes: QgisClass[],
  value: number | null,
): QgisClass | null {
  if (typeof value !== "number") return null;

  const index = classes.findIndex((_, position) =>
    classContains(classes, position, value),
  );

  return index === -1 ? null : classes[index];
}

/**
 * Condição MapLibre da classe `index` com a semântica de `classForValue`,
 * sem olhar as classes anteriores. Compartilhada com o destaque da legenda.
 * Ex.: `classCondition(["get", "v2023"], classes, 1)` → `["all", [">", …], ["<=", …]]`.
 */
export function classCondition(
  field: ExpressionSpecification,
  classes: QgisClass[],
  index: number,
): ExpressionSpecification {
  const { lower, upper } = classes[index];
  const lowerTest = index === 0 ? ">=" : ">";

  return ["all", [lowerTest, field, lower], ["<=", field, upper]];
}

/** Condição "o campo é número". Ex.: `isNumberCondition(["get", "v2023"])`. */
export function isNumberCondition(
  field: ExpressionSpecification,
): ExpressionSpecification {
  // WHY: o ExpressionSpecification do maplibre 4.7.1 não tipa o operador
  // `typeof`, embora a expressão exista em runtime.
  return [
    "==",
    ["typeof", field],
    "number",
  ] as unknown as ExpressionSpecification;
}

/** Condição "o campo não é número" (ausente, `null`, texto). */
export function hasNoNumberCondition(
  field: ExpressionSpecification,
): ExpressionSpecification {
  return ["!", isNumberCondition(field)];
}

/**
 * Expressão `case` do MapLibre com a mesma semântica de `classForValue`.
 * `v<ano>` ausente, `null` ou não numérico cai em NO_DATA_COLOR.
 * Ex.: `paint["fill-color"] = classColorExpression(style.classes, 2023)`.
 */
export function classColorExpression(
  classes: QgisClass[],
  ano: number,
): ExpressionSpecification {
  const field: ExpressionSpecification = ["get", yearField(ano)];
  const branches = classes.flatMap((item, index) => [
    classCondition(field, classes, index),
    item.color,
  ]);

  return [
    "case",
    hasNoNumberCondition(field),
    NO_DATA_COLOR,
    ...branches,
    NO_DATA_COLOR,
  ] as ExpressionSpecification;
}

// Com o raster da aridez por baixo o preenchimento some, mas as feições
// continuam lá: contornos, véu, hover e tooltip seguem funcionando.
export const TRANSPARENT_FILL: ExpressionSpecification = [
  "to-color",
  "rgba(0,0,0,0)",
];

/**
 * Cor do preenchimento das feições: as classes do ano, ou transparente quando
 * um raster é a camada principal do mapa.
 * Ex.: `indicatorFillColor(classes, 2023, true)` → `TRANSPARENT_FILL`.
 */
export function indicatorFillColor(
  classes: QgisClass[],
  ano: number,
  rasterBase: boolean,
): ExpressionSpecification {
  return rasterBase ? TRANSPARENT_FILL : classColorExpression(classes, ano);
}

/**
 * Contorno estadual do qgz com espessura mínima visível na tela; a cor não muda.
 * Ex.: `visibleStateOutline({ color: "#666666", widthPx: 0.57 })` → `{ color: "#666666", widthPx: 1.5 }`.
 */
export function visibleStateOutline(outline: QgisOutline): QgisOutline {
  return {
    ...outline,
    widthPx: Math.max(outline.widthPx, STATE_OUTLINE_MIN_WIDTH_PX),
  };
}

export type FeaturePaint = {
  color: ExpressionSpecification;
  outline: QgisOutline;
};

/**
 * Preenchimento e contorno das feições do indicador. A aridez não tem `.qgz`
 * de feição: fica transparente sobre o raster, com o contorno dos estados
 * (mesma cor e largura dos municipais nos outros `.qgz`).
 * Ex.: `featurePaint(styles, "aridez", 2021, true).color` → `TRANSPARENT_FILL`.
 */
export function featurePaint(
  styles: GeodataStyles,
  indicator: PanelIndicator,
  ano: number,
  rasterBase: boolean,
): FeaturePaint {
  if (indicator === "aridez") {
    return { color: TRANSPARENT_FILL, outline: styles.stateOutline };
  }
  const style = indicatorStyle(styles, indicator);

  return {
    color: indicatorFillColor(style.classes, ano, rasterBase),
    outline: style.outline,
  };
}
