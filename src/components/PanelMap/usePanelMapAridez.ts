"use client";

import { useEffect } from "react";

import { GEODATA_BASE_URL } from "@/components/PanelMap/useGeodata";
import {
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
): void {
  const year =
    aridez === "base" ? aridezRasterYear(manifest.aridez.years, ano) : null;
  const missing = aridez === "base" && year === null;

  useEffect(() => {
    if (missing) warnMissingRaster(manifest, ano);
  }, [missing, manifest, ano]);

  useEffect(() => {
    engine?.setAridez(
      year === null ? null : aridezOverlay(manifest, year, area),
    );
  }, [engine, manifest, year, area]);
}
