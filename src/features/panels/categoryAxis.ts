import { buildSignedAxis } from "@/features/panels/zeroAxis";

export type CategoryAxisInput = {
  width: number;
  height: number;

  // Quantas categorias (anos, faixas) dividem o eixo x em vãos iguais.
  count: number;

  // Maior valor desenhado; o eixo y vai de zero até um passo redondo acima dele.
  highest: number;

  // Menor valor desenhado (padrão 0). Negativo, o eixo desce abaixo do zero e
  // a linha do zero sobe (`buildSignedAxis`).
  lowest?: number;

  // Sem os valores do eixo y à esquerda (o valor vai escrito em cada coluna):
  // o desenho começa na borda e cada vão ganha a margem do eixo.
  hideValueAxis?: boolean;

  // Folga acima e abaixo do desenho; sem ela, `CATEGORY_PAD`.
  plotPad?: CategoryPlotPad;
};

export type CategoryPlotPad = { top: number; bottom: number };

export type CategoryAxis = {
  base: number;

  // `base` é a linha do zero, de onde as colunas partem; `bottom`, a borda de
  // baixo do desenho, onde ficam os rótulos das categorias. Sem negativo, as
  // duas coincidem.
  bottom: number;
  plot: { x1: number; x2: number };
  ticks: { y: number; value: number }[];

  // Largura do vão de cada categoria.
  slot: number;

  // Centro do vão da categoria, onde vão o rótulo, o grupo de colunas e o ponto.
  x: (index: number) => number;
  y: (value: number) => number;
};

/**
 * Índices das séries que a legenda deixou visíveis (`visible`, por índice);
 * sem `visible`, todas. A geometria desenha e mede o eixo só com elas.
 *
 * @example visibleSeriesIndexes(3, [true, false]) // [0, 2]
 */
export const visibleSeriesIndexes = (
  count: number,
  visible?: readonly boolean[],
): number[] =>
  Array.from({ length: count }, (_, index) => index).filter(
    (index) => visible?.[index] ?? true,
  );

/**
 * O maior valor desenhado, para o `highest` do eixo: null conta como zero e
 * `minMax` é o teto mínimo (o eixo não encolhe num recorte com valores
 * baixos).
 *
 * @example highestPlottedValue([12, null, 3], 50) // 50
 */
export const highestPlottedValue = (
  values: readonly (number | null)[],
  minMax = 0,
): number => Math.max(minMax, ...values.map((value) => value ?? 0));

/**
 * O menor valor desenhado, para o `lowest` do eixo: null conta como zero, e
 * nunca passa de zero (sem negativo, o eixo começa no zero).
 *
 * @example lowestPlottedValue([3, null, -2]) // -2
 */
export const lowestPlottedValue = (
  values: readonly (number | null)[],
): number => Math.min(0, ...values.map((value) => value ?? 0));

// Margens do desenho: o eixo à esquerda, o rótulo do valor acima do dado e o
// da categoria abaixo da base.
export const CATEGORY_PAD = { left: 44, right: 8, top: 22, bottom: 28 };

// Com negativo, o rótulo do valor vai abaixo da coluna: o desenho sobe e o
// rótulo da categoria fica na borda de baixo (`bottom`), para os dois não se
// tocarem nem quando o mínimo cai num tick (antes, 4 px de folga).
const NEGATIVE_LABEL_ROOM = 16;

/**
 * Moldura comum aos gráficos por categoria dos painéis (colunas e linhas):
 * vãos iguais no x e eixo y com ticks redondos que passam pelo zero
 * (`buildSignedAxis`), para os dois tipos alinharem quando ficam lado a lado.
 *
 * @example buildCategoryAxis({ width: 600, height: 240, count: 5, highest: 1513 }).ticks.at(-1)?.value // 1600
 */
export const buildCategoryAxis = (input: CategoryAxisInput): CategoryAxis => {
  const axis = buildSignedAxis(input.lowest ?? 0, input.highest);
  const left = input.hideValueAxis ? 0 : CATEGORY_PAD.left;
  const plotWidth = input.width - left - CATEGORY_PAD.right;
  const labelRoom = axis.min < 0 ? NEGATIVE_LABEL_ROOM : 0;
  const pad = input.plotPad ?? CATEGORY_PAD;
  const plotHeight = input.height - pad.top - pad.bottom - labelRoom;
  const slot = plotWidth / Math.max(1, input.count);
  const span = axis.max - axis.min;
  const y = (value: number) =>
    pad.top + plotHeight * (1 - (value - axis.min) / span);

  return {
    base: y(0),
    bottom: y(axis.min) + labelRoom,
    plot: { x1: left, x2: input.width - CATEGORY_PAD.right },
    ticks: axis.ticks.map((value) => ({ y: y(value), value })),
    slot,
    x: (index) => left + slot * (index + 0.5),
    y,
  };
};
