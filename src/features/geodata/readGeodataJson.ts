import { readFile } from "node:fs/promises";
import type { FeatureCollection } from "geojson";
import { resolveGeodataFile } from "@/features/geodata/geodataFile";

export type GeodataReader = (absolutePath: string) => Promise<string>;

const readUtf8: GeodataReader = (absolutePath) =>
  readFile(absolutePath, "utf8");

/**
 * Lê um GeoJSON de `root` pelos segmentos da URL. Devolve null em vez de lançar
 * quando falta a raiz, o arquivo não existe ou não é uma FeatureCollection: quem
 * chama decide se o mapa some ou se a página inteira cai.
 *
 * @example await readGeodataJson("/srv/geodata", ["vector", "estados_sudene.geojson"])
 */
export const readGeodataJson = async (
  root: string | undefined,
  segments: string[],
  read: GeodataReader = readUtf8,
): Promise<FeatureCollection | null> => {
  if (!root) return null;
  const file = resolveGeodataFile(root, segments);

  if (!file) return null;
  const text = await readTextOrNull(file.absolutePath, read);

  return text === null ? null : parseFeatureCollection(text);
};

const readTextOrNull = async (
  absolutePath: string,
  read: GeodataReader,
): Promise<string | null> => {
  try {
    return await read(absolutePath);
  } catch {
    return null;
  }
};

// WHY checado à mão: JSON.parse devolve `any`, e o resto do módulo confia no
// formato; sem esta guarda um arquivo truncado chega como mapa vazio.
const parseFeatureCollection = (text: string): FeatureCollection | null => {
  const value = parseJsonOrNull(text);

  return isFeatureCollection(value) ? value : null;
};

const parseJsonOrNull = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

const isFeatureCollection = (value: unknown): value is FeatureCollection => {
  if (typeof value !== "object" || value === null) return false;
  const shape = value as { type?: unknown; features?: unknown };

  return shape.type === "FeatureCollection" && Array.isArray(shape.features);
};
