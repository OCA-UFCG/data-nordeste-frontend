/**
 * Caminho SVG de uma linha a partir dos pontos, com uma casa decimal (o
 * suficiente na tela e menos texto no SVG baixado). Usado pelas linhas
 * desenhadas à mão dos painéis (IDH e perfil demográfico).
 *
 * @example linePath([{ x: 0, y: 10 }, { x: 5, y: 8 }]) // "M0.0 10.0L5.0 8.0"
 */
export const linePath = (points: readonly { x: number; y: number }[]): string =>
  points
    .map(
      ({ x, y }, index) =>
        `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join("");

const pointText = ({ x, y }: { x: number; y: number }): string =>
  `${x.toFixed(1)} ${y.toFixed(1)}`;

/**
 * Caminho SVG de uma curva suave pelos pontos (`ruPath` do protótipo): cada
 * trecho é uma Bézier cúbica com os dois controles no meio do x, então a
 * curva sai e chega horizontal em cada ponto e nunca passa acima do maior
 * vizinho (sem "barriga" falsa entre dois anos).
 *
 * @example smoothLinePath([{ x: 0, y: 10 }, { x: 10, y: 0 }]) // "M0.0 10.0C5.0 10.0 5.0 0.0 10.0 0.0"
 */
export const smoothLinePath = (
  points: readonly { x: number; y: number }[],
): string =>
  points
    .map((point, index) => {
      if (!index) return `M${pointText(point)}`;
      const previous = points[index - 1];
      const middle = (previous.x + point.x) / 2;

      return `C${pointText({ x: middle, y: previous.y })} ${pointText({ x: middle, y: point.y })} ${pointText(point)}`;
    })
    .join("");
