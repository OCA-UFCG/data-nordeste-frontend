import { keepAridezClassPixels } from "@/features/panelMap/aridezClassPixels";
import type { AridezPaletteEntry } from "@/features/panelMap/geodataTypes";

// PERF: decodificar e varrer o PNG inteiro custa; passar o mouse de novo na
// mesma pílula reaproveita a imagem pronta. A chave leva a URL do PNG (ano e
// área) e o valor da classe.
const isolatedUrls = new Map<string, Promise<string>>();

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error(`Aridez raster "${url}" did not load; expected a PNG.`));
    image.src = url;
  });
}

function canvasBlobUrl(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) =>
      blob
        ? resolve(URL.createObjectURL(blob))
        : reject(new Error("Aridez class canvas did not export a PNG blob.")),
    );
  });
}

async function isolate(
  url: string,
  palette: readonly AridezPaletteEntry[],
  value: number,
): Promise<string> {
  const image = await loadImage(url);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) throw new Error("Aridez class canvas has no 2d context.");
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  keepAridezClassPixels(pixels.data, palette, value);
  context.putImageData(pixels, 0, 0);

  return canvasBlobUrl(canvas);
}

/**
 * URL (`blob:`) do PNG da aridez só com os pixels da classe `value`, para o
 * destaque da pílula da legenda. Guardada por PNG e classe; uma falha sai do
 * cache para a próxima tentativa.
 *
 * @example await aridezClassImageUrl("/api/geodata/raster/aridez_2024_nordeste.png", styles.aridez, 3)
 */
export function aridezClassImageUrl(
  url: string,
  palette: readonly AridezPaletteEntry[],
  value: number,
): Promise<string> {
  const key = `${url}|${value}`;
  const cached = isolatedUrls.get(key);

  if (cached) return cached;
  const pending = isolate(url, palette, value);
  isolatedUrls.set(key, pending);
  pending.catch(() => isolatedUrls.delete(key));

  return pending;
}
