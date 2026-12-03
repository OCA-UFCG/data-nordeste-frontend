import { formatNumber, formatPercent } from "@/features/panels/format";
import {
  type InovaEtapa,
  type InovaEtapaKey,
  rotuloEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import { estimateTextWidth } from "@/features/panels/statImage";

export type FunnelRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type FunnelStepShape = {
  key: InovaEtapaKey;
  band: FunnelRect;
  bar: FunnelRect;
  labelTopPct: number;
  barRightPct: number;
};

export type InovaFunnelGeometry = {
  width: number;
  height: number;
  steps: FunnelStepShape[];
  links: string[];
};

// Proporções do protótipo (paineis.html, inoFunil): 384 de altura em três
// faixas de 100 com 42 de vão; tudo abaixo escala a partir daqui.
const PROTOTYPE_HEIGHT = 384;
const PROTOTYPE_ROW_HEIGHT = 100;
const PROTOTYPE_CURVE_NEAR = 10;
const PROTOTYPE_CURVE_FAR = 34;
const BAR_SHARE = 0.66;
const CENTRE_SHARE = 0.6;

// WHY largura mínima: uma etapa com 0 ou quase 0 some do funil; o mínimo
// mantém a barra visível sem mentir sobre a proporção das outras.
const MIN_BAR_WIDTH = 8;

export const INOVA_FUNNEL_BOX = { width: 1000, height: 384 } as const;

// Cores do funil do Figma: faixa de fundo, ligação entre etapas e barra.
export const INOVA_FUNNEL_COLORS = {
  faixa: "#F5E7DF",
  ligacao: "#D08267",
  barra: "#993F35",
} as const;

// "100% dos inscritos" (Figma), mas "28,46%" com duas casas.
export const pctInscritosTexto = (pct: number): string =>
  `${formatPercent(pct, Number.isInteger(pct) ? 0 : 2)} dos inscritos`;

// Folga do rótulo dentro da barra (8 px de cada lado), para o texto não
// encostar na borda.
const ROTULO_PADDING = 16;
const ROTULO_NUMERO_SIZE = 18;
const ROTULO_NOME_SIZE = 14;

const rotuloLarguraPx = (etapa: InovaEtapa): number =>
  Math.max(
    estimateTextWidth(formatNumber(etapa.valor), ROTULO_NUMERO_SIZE),
    estimateTextWidth(rotuloEtapa(etapa.key, etapa.valor), ROTULO_NOME_SIZE),
  ) + ROTULO_PADDING;

/**
 * Se o rótulo da etapa cabe dentro da barra, já convertida para px do
 * contêiner (`containerPx` é a largura real da tela, `boxWidth` a do funil).
 *
 * @example rotuloCabeNaBarra({ key: "habilitados", valor: 74, pctInscritos: 28.46 }, 188, 1000, 1000) // true
 */
export const rotuloCabeNaBarra = (
  etapa: InovaEtapa,
  barWidth: number,
  boxWidth: number,
  containerPx: number,
): boolean => {
  // WHY: o texto é branco e só se lê sobre a barra vermelha. Quando ele não cabe
  // (uma barra de 8 px com "0 habilitados"), o rótulo sai para fora, à direita,
  // em tinta escura. Revisão da PR #485.
  const barPx = (barWidth / boxWidth) * containerPx;

  return barPx >= rotuloLarguraPx(etapa);
};

const round2 = (value: number): number => Number(value.toFixed(2));

const barWidthFor = (
  valor: number,
  maxValor: number,
  width: number,
): number => {
  if (maxValor <= 0) return MIN_BAR_WIDTH;

  return Math.max(MIN_BAR_WIDTH, (valor / maxValor) * BAR_SHARE * width);
};

const rowYOf = (index: number, rowHeight: number, rowGap: number): number =>
  index * (rowHeight + rowGap);

const buildStep = (
  etapa: InovaEtapa,
  index: number,
  maxValor: number,
  box: { width: number; height: number },
  rows: { height: number; gap: number },
): FunnelStepShape => {
  const y = rowYOf(index, rows.height, rows.gap);
  const barWidth = barWidthFor(etapa.valor, maxValor, box.width);
  const centre = CENTRE_SHARE * box.width;
  const bar = {
    x: round2(centre - barWidth / 2),
    y: round2(y),
    width: round2(barWidth),
    height: round2(rows.height),
  };

  return {
    key: etapa.key,
    band: { x: 0, y: round2(y), width: box.width, height: round2(rows.height) },
    bar,
    labelTopPct: round2(((bar.y + bar.height / 2) / box.height) * 100),
    barRightPct: round2(((bar.x + bar.width) / box.width) * 100),
  };
};

const linkPath = (
  upper: FunnelRect,
  lower: FunnelRect,
  box: { width: number },
  scale: number,
): string => {
  const cx = CENTRE_SHARE * box.width;
  const a = upper.width / 2;
  const b = lower.width / 2;
  const y0 = upper.y + upper.height;
  const y1 = lower.y;
  const near = y0 + PROTOTYPE_CURVE_NEAR * scale;
  const far = y0 + PROTOTYPE_CURVE_FAR * scale;

  return [
    `M${round2(cx - a)} ${round2(y0)}`,
    `C${round2(cx - a)} ${round2(far)} ${round2(cx - b)} ${round2(near)} ${round2(cx - b)} ${round2(y1)}`,
    `L${round2(cx + b)} ${round2(y1)}`,
    `C${round2(cx + b)} ${round2(near)} ${round2(cx + a)} ${round2(far)} ${round2(cx + a)} ${round2(y0)}Z`,
  ].join("");
};

const buildLinks = (
  steps: FunnelStepShape[],
  box: { width: number },
  scale: number,
): string[] =>
  steps
    .slice(1)
    .map((step, index) => linkPath(steps[index].bar, step.bar, box, scale));

/**
 * Geometria do funil de inscritos → habilitados → selecionados: três faixas
 * de largura total, barras centradas proporcionais ao primeiro valor e os
 * caminhos curvos entre elas. Porta o `inoFunil` do protótipo.
 *
 * @example buildInovaFunnel([{ key: "inscritos", valor: 260, pctInscritos: null }]).steps[0].bar.width // 660
 */
export const buildInovaFunnel = (
  etapas: readonly InovaEtapa[],
  box: { width: number; height: number } = INOVA_FUNNEL_BOX,
): InovaFunnelGeometry => {
  const scale = box.height / PROTOTYPE_HEIGHT;
  const rowHeight = PROTOTYPE_ROW_HEIGHT * scale;
  const rows = { height: rowHeight, gap: (box.height - 3 * rowHeight) / 2 };
  const maxValor = etapas[0]?.valor ?? 0;
  const steps = etapas.map((etapa, index) =>
    buildStep(etapa, index, maxValor, box, rows),
  );

  return {
    width: box.width,
    height: box.height,
    steps,
    links: buildLinks(steps, box, scale),
  };
};
