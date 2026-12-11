import { describe, expect, it } from "vitest";

import { keepAridezClassPixels } from "@/features/panelMap/aridezClassPixels";
import type { AridezPaletteEntry } from "@/features/panelMap/geodataTypes";

const PALETTE: AridezPaletteEntry[] = [
  { value: 2, color: "#d7191b", label: "Árido" },
  { value: 3, color: "#fdae61", label: "Semiárido" },
  { value: 5, color: "#2b83ba", label: "Úmido" },
];

// Um pixel RGBA por cor; o último é transparente (fora da área).
const pixelsOf = (...rgba: number[][]) => new Uint8ClampedArray(rgba.flat());

const alphas = (pixels: Uint8ClampedArray) =>
  Array.from(pixels.filter((_, index) => index % 4 === 3));

describe("keepAridezClassPixels", () => {
  it("keeps only the pixels of the chosen class", () => {
    const pixels = pixelsOf(
      [215, 25, 27, 255],
      [253, 174, 97, 255],
      [43, 131, 186, 255],
      [0, 0, 0, 0],
    );

    keepAridezClassPixels(pixels, PALETTE, 3);

    expect(alphas(pixels)).toEqual([0, 255, 0, 0]);
  });

  // O navegador pode corrigir a cor ao decodificar o PNG: a classe não pode
  // ficar com buracos por um canal fora por pouco.
  it("matches a slightly shifted color to its nearest class", () => {
    const pixels = pixelsOf([250, 176, 99, 255], [45, 128, 190, 255]);

    keepAridezClassPixels(pixels, PALETTE, 5);

    expect(alphas(pixels)).toEqual([0, 255]);
  });

  it("names the bad color when the palette is not hex", () => {
    const palette = [{ value: 9, color: "red", label: "?" }];

    expect(() =>
      keepAridezClassPixels(pixelsOf([0, 0, 0, 255]), palette, 9),
    ).toThrow('"red" for class 9');
  });
});
