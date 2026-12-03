import { readFile } from "node:fs/promises";
import {
  type GeodataJsonReader,
  resolveGeodataFile,
} from "@/features/geodata/geodataFile";

const isMissingFile = (error: unknown): boolean =>
  (error as NodeJS.ErrnoException)?.code === "ENOENT";

const readText = async (absolutePath: string): Promise<string | null> => {
  try {
    return await readFile(absolutePath, "utf8");
  } catch (error) {
    if (isMissingFile(error)) return null;
    throw error;
  }
};

const parseGeodataJson = (text: string, absolutePath: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(
      `Geodata file "${absolutePath}" is not valid JSON (${(error as Error).message}); expected a GeoJSON written by scripts/geodata.`,
    );
  }
};

/**
 * Leitor de JSON sob `root`. Null sem `root` (fora do gamma e do beta), sem o
 * arquivo, ou com um caminho que sairia da pasta (`resolveGeodataFile`
 * barra). JSON inválido lança erro com o caminho.
 *
 * @example await createGeodataJsonReader("/geodata")(["vector", "ucs", "261928.geojson"])
 */
export const createGeodataJsonReader =
  (root: string | undefined): GeodataJsonReader =>
  async (segments) => {
    if (!root) return null;
    const file = resolveGeodataFile(root, segments);

    if (!file) return null;
    const text = await readText(file.absolutePath);

    return text === null ? null : parseGeodataJson(text, file.absolutePath);
  };

/**
 * O leitor do GEODATA_DIR deste servidor, para as páginas passarem às cargas.
 *
 * @example await loadConservacaoUnidadePanel(queryDataDb, uc, readGeodataJson)
 */
export const readGeodataJson: GeodataJsonReader = (segments) =>
  createGeodataJsonReader(process.env.GEODATA_DIR)(segments);
