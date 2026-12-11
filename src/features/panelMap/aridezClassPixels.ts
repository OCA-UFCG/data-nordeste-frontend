import { parseHex, type Rgb } from "@/features/colors/contrast";
import type { AridezPaletteEntry } from "@/features/panelMap/geodataTypes";

const squaredDistance = (pixels: Uint8ClampedArray, at: number, rgb: Rgb) =>
  (pixels[at] - rgb[0]) ** 2 +
  (pixels[at + 1] - rgb[1]) ** 2 +
  (pixels[at + 2] - rgb[2]) ** 2;

// Índice da cor da paleta mais próxima do pixel em `at`.
function nearestColor(
  pixels: Uint8ClampedArray,
  at: number,
  colors: readonly Rgb[],
): number {
  let nearest = 0;

  for (let index = 1; index < colors.length; index++) {
    const distance = squaredDistance(pixels, at, colors[index]);

    if (distance < squaredDistance(pixels, at, colors[nearest])) {
      nearest = index;
    }
  }

  return nearest;
}

const paletteColors = (palette: readonly AridezPaletteEntry[]): Rgb[] =>
  palette.map((entry) => {
    const rgb = parseHex(entry.color);

    if (rgb) return rgb;
    throw new Error(
      `Aridez palette color "${entry.color}" for class ${entry.value} is not a #rrggbb hex color.`,
    );
  });

/**
 * Apaga (alfa 0), nos pixels RGBA de um PNG da aridez, tudo o que não é da
 * classe `value`: a pílula da legenda mostra no mapa só os pixels da classe.
 * Cada pixel vai para a cor da paleta mais próxima. O pipeline pinta com
 * `-nearest_color_entry` (cores exatas), mas o navegador pode corrigir a cor
 * ao decodificar, e a cor exata deixaria a classe com buracos.
 *
 * Ex.: `keepAridezClassPixels(imageData.data, styles.aridez, 3)` deixa só o Semiárido.
 */
export function keepAridezClassPixels(
  pixels: Uint8ClampedArray,
  palette: readonly AridezPaletteEntry[],
  value: number,
): void {
  const colors = paletteColors(palette);
  const keep = palette.findIndex((entry) => entry.value === value);

  for (let at = 0; at < pixels.length; at += 4) {
    if (pixels[at + 3] === 0) continue;
    if (nearestColor(pixels, at, colors) !== keep) pixels[at + 3] = 0;
  }
}
