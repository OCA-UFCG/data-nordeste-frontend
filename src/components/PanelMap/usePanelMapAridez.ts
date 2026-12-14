"use client";

import { useEffect } from "react";

import { GEODATA_BASE_URL } from "@/components/PanelMap/useGeodata";
import {
  maskAridezPixels,
  aridezRasterFile,
  aridezRasterYear,
  type PanelMapAridez,
} from "@/features/panelMap/aridezRaster";
import type { GeodataManifest } from "@/features/panelMap/geodataTypes";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import type { AridezOverlay, PanelMapEngine } from "@/lib/panelMapEngine";

/**
 * Raster da década recortado pela área.
 * Ex.: `aridezOverlay(manifest, 2020, "semiarido").url` → `"/api/geodata/raster/aridez_2020_semiarido.png"`.
 */
export function aridezOverlay(
  manifest: GeodataManifest,
  year: number,
  area: TerritorialArea,
): AridezOverlay {
  return {
    url: `${GEODATA_BASE_URL}/${aridezRasterFile(year, area)}`,
    bounds: manifest.aridez.bounds,
  };
}

function filteredRaster(image: HTMLImageElement, color: string): string {
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) return image.src;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  maskAridezPixels(pixels.data, color);
  context.putImageData(pixels, 0, 0);

  return canvas.toDataURL();
}

// Sem o PNG do ano o mapa fica só com os contornos; o aviso diz qual PNG
// faltou nos geodados do ambiente (o manifest é lido no navegador).
function warnMissingRaster(manifest: GeodataManifest, ano: number): void {
  console.warn(
    JSON.stringify({
      event: "aridez_raster_missing",
      ano,
      expectedRasterYear: ano - 1,
      manifestYears: manifest.aridez.years,
    }),
  );
}

/**
 * Espelha no motor o raster da aridez do modo, do ano e da área. Sem o PNG
 * da janela do ano no manifest, fica sem raster e avisa no console; trocar a
 * área troca a imagem.
 *
 * @example usePanelMapAridez(engine, manifest, "base", 2021, "semiarido") // raster de 2020 no Semiárido
 */
export function usePanelMapAridez(
  engine: PanelMapEngine | null,
  manifest: GeodataManifest,
  aridez: PanelMapAridez,
  ano: number,
  area: TerritorialArea,
  color: string | null,
): boolean {
  const year =
    aridez === "base" ? aridezRasterYear(manifest.aridez.years, ano) : null;
  const missing = aridez === "base" && year === null;

  useEffect(() => {
    if (missing) warnMissingRaster(manifest, ano);
  }, [missing, manifest, ano]);

  useEffect(() => {
    if (!engine) return;
    if (year === null) return engine.setAridez(null);
    const overlay = aridezOverlay(manifest, year, area);
    if (!color) return engine.setAridez(overlay);

    // A leitura do PNG pode terminar depois de outra seleção, inclusive ao trocar o ano.
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active)
        engine.setAridez({ ...overlay, url: filteredRaster(image, color) });
    };
    image.onerror = () => {
      if (active) engine.setAridez(null);
    };
    image.src = overlay.url;

    return () => {
      active = false;
    };
  }, [engine, manifest, year, area, color]);

  return missing;
}
