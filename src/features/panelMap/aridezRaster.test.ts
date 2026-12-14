import { describe, expect, it } from "vitest";

import {
  maskAridezPixels,
  aridezModeFor,
  aridezRasterFile,
  aridezRasterYear,
} from "@/features/panelMap/aridezRaster";

const MANIFEST_YEARS = [1990, 2000, 2010, 2020, 2024];

describe("aridezRasterYear", () => {
  it.each([
    [1991, 1990],
    [2001, 2000],
    [2011, 2010],
    [2021, 2020],
    [2025, 2024],
  ])("o ano %i usa o raster de %i (fim da janela)", (ano, windowEnd) => {
    expect(aridezRasterYear(MANIFEST_YEARS, ano)).toBe(windowEnd);
  });

  // Regressão: o 2025 caía em silêncio no raster de 2020 (outra janela de 30
  // anos) quando o PNG de 2024 não estava nos geodados.
  it("sem o PNG do fim da janela fica sem raster, não usa outra janela", () => {
    expect(aridezRasterYear([1990, 2000, 2010, 2020], 2025)).toBeNull();
  });

  it("não depende da ordem do manifest", () => {
    expect(aridezRasterYear([2024, 1990, 2010], 2011)).toBe(2010);
  });

  it("antes da primeira janela não há raster", () => {
    expect(aridezRasterYear(MANIFEST_YEARS, 1989)).toBeNull();
    expect(aridezRasterYear([], 2021)).toBeNull();
  });
});

describe("aridezModeFor", () => {
  it("o mapa da aridez nasce com o raster", () => {
    expect(aridezModeFor("aridez")).toBe("base");
  });

  it("os outros mapas nascem sem", () => {
    expect(aridezModeFor("pib")).toBe("off");
    expect(aridezModeFor("idh")).toBe("off");
  });

  it("o modo dito pelo painel vale", () => {
    expect(aridezModeFor("aridez", "off")).toBe("off");
    expect(aridezModeFor("demografia", "base")).toBe("base");
  });
});

describe("aridezRasterFile", () => {
  it("o PNG da década é o recortado pela área", () => {
    expect(aridezRasterFile(2020, "semiarido")).toBe(
      "raster/aridez_2020_semiarido.png",
    );
    expect(aridezRasterFile(1990, "nordeste")).toBe(
      "raster/aridez_1990_nordeste.png",
    );
  });
});

it("isola o úmido sem colorir a parte transparente nem deixar subúmido no mesmo município", () => {
  const pixels = new Uint8ClampedArray([
    44, 131, 185, 255, 198, 232, 172, 255, 44, 131, 185, 0,
  ]);
  maskAridezPixels(pixels, "#2c83b9");
  expect([pixels[3], pixels[7], pixels[11]]).toEqual([255, 0, 0]);
});
