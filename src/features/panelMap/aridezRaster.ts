import type { PanelIndicator } from "@/features/panelMap/geodataTypes";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

/**
 * Ano do PNG de aridez para o ano do painel. O PNG leva o último ano da
 * janela de 30 anos e o painel, o ano seguinte (`ano_consolidacao`: 2025 =
 * 1995–2024, ver `aridezPanel.ts`). Sem esse PNG no manifest, `null`.
 * Ex.: `aridezRasterYear([1990, 2000, 2010, 2020, 2024], 2025)` → `2024`.
 */
export function aridezRasterYear(
  years: readonly number[],
  ano: number,
): number | null {
  const windowEnd = ano - 1;

  // IMPORTANT: só o PNG da mesma janela. Cair no mais recente que houver
  // mostraria outra janela ao lado dos números do ano (o 2025 virava o raster
  // de 2020 quando faltava o PNG de 2024 nos geodados de um ambiente).
  return years.includes(windowEnd) ? windowEnd : null;
}

/**
 * PNG da aridez da década recortado pela área do painel, relativo ao
 * GEODATA_DIR: fora da área o pipeline deixa transparente.
 * Ex.: `aridezRasterFile(2020, "semiarido")` → `"raster/aridez_2020_semiarido.png"`.
 */
export function aridezRasterFile(year: number, area: TerritorialArea): string {
  return `raster/aridez_${year}_${area}.png`;
}

/**
 * Raster do índice de aridez no mapa: `"off"` não mostra; `"base"` mostra o
 * da década do ano do painel, sempre ligado, como camada principal.
 */
export type PanelMapAridez = "off" | "base";

/**
 * Modo do raster quando o painel não diz: o mapa da aridez já nasce com ele;
 * os outros, sem. Ex.: `aridezModeFor("aridez")` → `"base"`.
 */
export function aridezModeFor(
  indicator: PanelIndicator,
  aridez?: PanelMapAridez,
): PanelMapAridez {
  return aridez ?? (indicator === "aridez" ? "base" : "off");
}

/** Mantém a transparência do recorte e só os pixels da cor da legenda.
 * @example maskAridezPixels(image.data, "#d7191b")
 */
export function maskAridezPixels(
  pixels: Uint8ClampedArray,
  color: string,
): void {
  const rgb = Number.parseInt(color.slice(1), 16);
  for (let i = 0; i < pixels.length; i += 4) {
    const pixel = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
    if (pixel !== rgb) pixels[i + 3] = 0;
  }
}
