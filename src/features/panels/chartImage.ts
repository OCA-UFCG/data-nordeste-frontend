import { MUTED_COLOR, TEXT_COLOR } from "@/features/panels/chartBase";
import { wrapWords } from "@/features/panels/mapPosterText";

export type ChartImageFormat = "png" | "svg";

// Tamanho do gráfico na tela (px CSS); título e fonte são opcionais ("Incluir
// título e fonte" no menu do card).
export type ChartImageFrame = {
  width: number;
  height: number;
  title?: string;
  source?: string;
};

export type ChartImageLayout = {
  width: number;
  height: number;
  chartX: number;
  chartY: number;
  titleLines: string[];
  titleY: number;
  sourceLines: string[];
  sourceY: number;
};

const PADDING = 24;
const GAP = 12;

// Os mesmos textos no PNG (canvas) e no SVG. `maxLines` limita a quebra: o
// que passar disso termina em reticências.
export const CHART_IMAGE_TEXT = {
  title: {
    size: 20,
    weight: 600,
    color: TEXT_COLOR,
    lineHeight: 26,
    maxLines: 3,
  },
  source: {
    size: 13,
    weight: 400,
    color: MUTED_COLOR,
    lineHeight: 18,
    maxLines: 3,
  },
} as const;

type ChartImageTextStyle =
  (typeof CHART_IMAGE_TEXT)[keyof typeof CHART_IMAGE_TEXT];

// IMPORTANT: o texto quebra na largura do gráfico. No celular o gráfico tem
// ~324 px e a fonte numa linha só saía cortada na imagem baixada.
const wrapChartText = (
  text: string | undefined,
  width: number,
  style: ChartImageTextStyle,
): string[] =>
  text ? wrapWords(text, width, style.size, style.weight, style.maxLines) : [];

// Altura do bloco de texto da primeira linha de base até a última.
const extraLinesHeight = (lines: string[], style: ChartImageTextStyle) =>
  Math.max(lines.length - 1, 0) * style.lineHeight;

/**
 * Onde cada parte da imagem baixada fica: título em cima, gráfico no meio e
 * fonte embaixo, com margem branca em volta. Título e fonte quebram em
 * linhas na largura do gráfico; `titleY` e `sourceY` são as linhas de base da
 * primeira linha de cada um.
 *
 * @example layoutChartImage({ width: 600, height: 300, title: "IDH" }).chartY // 56
 */
export const layoutChartImage = ({
  width,
  height,
  title,
  source,
}: ChartImageFrame): ChartImageLayout => {
  const { title: titleStyle, source: sourceStyle } = CHART_IMAGE_TEXT;
  const titleLines = wrapChartText(title, width, titleStyle);
  const sourceLines = wrapChartText(source, width, sourceStyle);
  const titleY = PADDING + titleStyle.size;
  const chartY = titleLines.length
    ? titleY + extraLinesHeight(titleLines, titleStyle) + GAP
    : PADDING;
  const sourceY = chartY + height + GAP + sourceStyle.size;
  const bottom = sourceLines.length
    ? sourceY + extraLinesHeight(sourceLines, sourceStyle) + PADDING
    : chartY + height + PADDING;

  return {
    width: width + PADDING * 2,
    height: bottom,
    chartX: PADDING,
    chartY,
    titleLines,
    titleY,
    sourceLines,
    sourceY,
  };
};

// Texto de títulos, fontes e valores dentro do SVG; também usado em statImage e no cartaz do mapa.
export const escapeXml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Um `<text>` por linha: o SVG não quebra texto sozinho.
const svgTextLines = (
  lines: string[],
  firstY: number,
  style: ChartImageTextStyle,
) =>
  lines
    .map(
      (line, index) =>
        `<text x="${PADDING}" y="${firstY + index * style.lineHeight}" font-family="Inter, sans-serif" font-size="${style.size}" font-weight="${style.weight}" fill="${style.color}">${escapeXml(line)}</text>`,
    )
    .join("");

/**
 * Imagem SVG do card: o gráfico (data URL do ECharts) com título e fonte em
 * volta. Os textos são escapados porque vêm de títulos e fontes do painel.
 *
 * @example buildChartSvg(chart.getDataURL(), { width: 600, height: 300, title: "IDH" })
 */
export const buildChartSvg = (
  chartUrl: string,
  frame: ChartImageFrame,
): string => {
  const layout = layoutChartImage(frame);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${layout.width}" height="${layout.height}" viewBox="0 0 ${layout.width} ${layout.height}">`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
    svgTextLines(layout.titleLines, layout.titleY, CHART_IMAGE_TEXT.title),
    `<image href="${escapeXml(chartUrl)}" x="${layout.chartX}" y="${layout.chartY}" width="${frame.width}" height="${frame.height}"/>`,
    svgTextLines(layout.sourceLines, layout.sourceY, CHART_IMAGE_TEXT.source),
    "</svg>",
  ].join("");
};

/**
 * Nome do arquivo a partir do título do card, sem acentos nem espaços.
 *
 * @example chartImageFileName("Mapa do IDH por estado", "png") // "mapa-do-idh-por-estado.png"
 */
export const chartImageFileName = (
  title: string,
  format: ChartImageFormat,
): string => {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${slug || "grafico"}.${format}`;
};
