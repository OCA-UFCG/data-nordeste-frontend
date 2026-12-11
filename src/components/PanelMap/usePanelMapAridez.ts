"use client";

import { useEffect, useMemo } from "react";

import { GEODATA_BASE_URL } from "@/components/PanelMap/useGeodata";
import {
  aridezRasterFile,
  aridezRasterYear,
  type PanelMapAridez,
} from "@/features/panelMap/aridezRaster";
import type {
  AridezPaletteEntry,
  GeodataManifest,
} from "@/features/panelMap/geodataTypes";
import type { TerritorialArea } from "@/features/panels/territorialFilters";
import { aridezClassImageUrl } from "@/lib/panelMap/aridezClassImage";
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
 * Classe da legenda em destaque no raster: o valor dela na paleta e a paleta
 * para achar a cor. `value: null`: sem destaque, o raster inteiro.
 */
export type AridezRasterClass = {
  palette: readonly AridezPaletteEntry[];
  value: number | null;
};

const warnIsolateFailed = (value: number, error: Error) =>
  console.warn(
    JSON.stringify({
      event: "aridez_class_isolate_failed",
      value,
      message: error.message,
    }),
  );

// Com uma pílula ativa, o PNG só com os pixels da classe; se ele falhar, o
// raster inteiro. WHY sem repor o raster inteiro antes: o `updateImage`
// recarrega a imagem e o mapa piscaria a cada pílula. `cancelled` descarta a
// imagem de uma pílula que o mouse já deixou.
function useAridezOverlay(
  engine: PanelMapEngine | null,
  overlay: AridezOverlay | null,
  { palette, value }: AridezRasterClass,
): void {
  useEffect(() => {
    let cancelled = false;
    const show = (next: AridezOverlay | null) =>
      !cancelled && engine?.setAridez(next);

    if (!overlay || value === null) {
      show(overlay);

      return;
    }
    aridezClassImageUrl(overlay.url, palette, value).then(
      (url) => show({ ...overlay, url }),
      (error: Error) => {
        warnIsolateFailed(value, error);
        show(overlay);
      },
    );

    return () => {
      cancelled = true;
    };
  }, [engine, overlay, palette, value]);
}

/**
 * Espelha no motor o raster da aridez do modo, do ano e da área. Sem o PNG
 * da janela do ano no manifest, fica sem raster e avisa no console; trocar a
 * área troca a imagem. Com uma classe da legenda em destaque, o raster mostra
 * só os pixels dela.
 *
 * @example usePanelMapAridez(engine, manifest, "base", 2021, "semiarido", { palette, value: null }) // raster de 2020 no Semiárido
 */
export function usePanelMapAridez(
  engine: PanelMapEngine | null,
  manifest: GeodataManifest,
  aridez: PanelMapAridez,
  ano: number,
  area: TerritorialArea,
  rasterClass: AridezRasterClass,
): void {
  const year =
    aridez === "base" ? aridezRasterYear(manifest.aridez.years, ano) : null;
  const missing = aridez === "base" && year === null;
  const overlay = useMemo(
    () => (year === null ? null : aridezOverlay(manifest, year, area)),
    [manifest, year, area],
  );

  useEffect(() => {
    if (missing) warnMissingRaster(manifest, ano);
  }, [missing, manifest, ano]);

  useAridezOverlay(engine, overlay, rasterClass);
}
