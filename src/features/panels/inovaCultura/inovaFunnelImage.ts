import { escapeXml } from "@/features/panels/chartImage";
import { formatNumber } from "@/features/panels/format";
import {
  type InovaEtapa,
  rotuloEtapa,
} from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import {
  buildInovaFunnel,
  type FunnelStepShape,
  INOVA_FUNNEL_BOX,
  INOVA_FUNNEL_COLORS,
  type InovaFunnelGeometry,
  pctInscritosTexto,
  rotuloCabeNaBarra,
} from "@/features/panels/inovaCultura/inovaFunnel";
import type { StatImageMarkup } from "@/features/panels/statImage";

// Mesmo centro do HTML (CENTRO_PCT de 60%): o rótulo de dentro fica sobre a barra.
const CENTRE_X = INOVA_FUNNEL_BOX.width * 0.6;
const FONT = "Inter, Arial, sans-serif";
const INK = "#1B1A1C";
const PCT_INK = "#512522";
const WHITE = "#ffffff";

const bandsMarkup = (steps: FunnelStepShape[]): string =>
  steps
    .map(
      ({ band }) =>
        `<rect x="${band.x}" y="${band.y}" width="${band.width}" height="${band.height}" fill="${INOVA_FUNNEL_COLORS.faixa}"/>`,
    )
    .join("");

const linksMarkup = (links: string[]): string =>
  links
    .map((d) => `<path d="${d}" fill="${INOVA_FUNNEL_COLORS.ligacao}"/>`)
    .join("");

const barsMarkup = (steps: FunnelStepShape[]): string =>
  steps
    .map(
      ({ bar }) =>
        `<rect x="${bar.x}" y="${bar.y}" width="${bar.width}" height="${bar.height}" fill="${INOVA_FUNNEL_COLORS.barra}"/>`,
    )
    .join("");

const textMarkup = (
  x: number,
  y: number,
  attributes: string,
  content: string,
): string =>
  `<text x="${x}" y="${y}" font-family="${FONT}" dominant-baseline="middle" ${attributes}>${content}</text>`;

const rowCentre = (step: FunnelStepShape): number =>
  step.bar.y + step.bar.height / 2;

// "% dos inscritos" à esquerda da linha, como o `left-3` do card.
const pctMarkup = (pct: number, step: FunnelStepShape): string =>
  textMarkup(
    12,
    rowCentre(step),
    `font-size="14" font-weight="600" fill="${PCT_INK}"`,
    escapeXml(pctInscritosTexto(pct)),
  );

// Número em negrito acima e nome embaixo, centrados sobre a barra.
const dentroMarkup = (etapa: InovaEtapa, step: FunnelStepShape): string => {
  const centre = rowCentre(step);
  const numero = textMarkup(
    CENTRE_X,
    centre - 8,
    `text-anchor="middle" font-size="18" font-weight="700" fill="${WHITE}"`,
    escapeXml(formatNumber(etapa.valor)),
  );
  const nome = textMarkup(
    CENTRE_X,
    centre + 12,
    `text-anchor="middle" font-size="14" fill="${WHITE}"`,
    escapeXml(rotuloEtapa(etapa.key, etapa.valor)),
  );

  return numero + nome;
};

// Uma linha à direita da barra, com o número em negrito: "0 habilitados".
const foraMarkup = (etapa: InovaEtapa, step: FunnelStepShape): string =>
  textMarkup(
    step.bar.x + step.bar.width + 8,
    rowCentre(step),
    `font-size="14" fill="${INK}"`,
    `<tspan font-weight="700">${escapeXml(formatNumber(etapa.valor))}</tspan> ${escapeXml(rotuloEtapa(etapa.key, etapa.valor))}`,
  );

const cabeDentro = (
  etapa: InovaEtapa,
  step: FunnelStepShape,
  ultima: boolean,
): boolean =>
  !ultima &&
  rotuloCabeNaBarra(
    etapa,
    step.bar.width,
    INOVA_FUNNEL_BOX.width,
    INOVA_FUNNEL_BOX.width,
  );

const rotuloMarkup = (
  etapa: InovaEtapa,
  step: FunnelStepShape,
  ultima: boolean,
): string =>
  cabeDentro(etapa, step, ultima)
    ? dentroMarkup(etapa, step)
    : foraMarkup(etapa, step);

// Os textos de uma etapa: a parcela (a partir da segunda) e o rótulo.
const etapaTextos = (
  etapa: InovaEtapa,
  index: number,
  step: FunnelStepShape,
  ultima: boolean,
): string =>
  [
    etapa.pctInscritos !== null && index > 0
      ? pctMarkup(etapa.pctInscritos, step)
      : "",
    rotuloMarkup(etapa, step, ultima),
  ].join("");

const textosMarkup = (
  etapas: readonly InovaEtapa[],
  geometry: InovaFunnelGeometry,
): string =>
  etapas
    .map((etapa, index) =>
      etapaTextos(
        etapa,
        index,
        geometry.steps[index],
        index === etapas.length - 1,
      ),
    )
    .join("");

/**
 * Funil do Inova Cultura desenhado em SVG com os números, os nomes e as
 * parcelas, para o "Baixar imagem". Na tela esses textos são HTML sobre o
 * funil; aqui eles vão dentro do próprio SVG, que é o que o download copia.
 *
 * @example buildInovaFunnelImage([{ key: "inscritos", valor: 260, pctInscritos: null }]).width // 1000
 */
export const buildInovaFunnelImage = (
  etapas: readonly InovaEtapa[],
): StatImageMarkup => {
  const geometry = buildInovaFunnel(etapas);
  const { width, height } = geometry;

  return {
    width,
    height,
    svg: [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
      bandsMarkup(geometry.steps),
      linksMarkup(geometry.links),
      barsMarkup(geometry.steps),
      textosMarkup(etapas, geometry),
      "</svg>",
    ].join(""),
  };
};
