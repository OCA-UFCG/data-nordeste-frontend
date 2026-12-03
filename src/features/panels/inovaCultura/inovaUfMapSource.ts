import {
  type GeodataReader,
  readGeodataJson,
} from "@/features/geodata/readGeodataJson";
import {
  buildUfMapGeometry,
  type UfMapGeometry,
} from "@/features/panels/inovaCultura/ufMapGeometry";

const SUDENE_SEGMENTS = ["vector", "estados_sudene.geojson"];

// INTENTIONAL: `estados_fora_sudene.geojson` não é a malha dos vizinhos, e sim
// a parte de MG e ES fora da Sudene; o fundo usa as 27 UFs.
const VIZINHOS_SEGMENTS = ["vector", "estados.geojson"];

type GeodataBuild = {
  geometry: UfMapGeometry | null;
  complete: boolean;
};

// PERF: ler e projetar os GeoJSON custa dezenas de ms; uma vez por processo
// basta. Indexado pela raiz para que testes com raízes diferentes não se
// misturem. Resultados incompletos (falha ou vizinhos ausentes) não entram
// aqui: um arquivo gerado depois precisa ser lido.
const cache = new Map<string, Promise<UfMapGeometry | null>>();

const logFailure = (root: string | undefined, reason: string): null => {
  console.error(
    JSON.stringify({ event: "inova_cultura_geodata_failed", root, reason }),
  );

  return null;
};

// WARNING: sem os vizinhos o mapa ainda funciona, sem o fundo de MG/ES; por
// isso a geometria é devolvida, marcada como incompleta para não ser cacheada.
const buildWithNeighbours = (
  root: string,
  sudene: Parameters<typeof buildUfMapGeometry>[0],
  vizinhos: Parameters<typeof buildUfMapGeometry>[1],
): GeodataBuild => {
  if (!vizinhos) logFailure(root, "neighbours_file_missing_or_invalid");

  return {
    geometry: buildUfMapGeometry(sudene, vizinhos),
    complete: vizinhos !== null,
  };
};

const buildFromFiles = async (
  root: string,
  read: GeodataReader | undefined,
): Promise<GeodataBuild> => {
  try {
    const sudene = await readGeodataJson(root, SUDENE_SEGMENTS, read);

    if (!sudene)
      return {
        geometry: logFailure(root, "sudene_file_missing_or_invalid"),
        complete: false,
      };
    const vizinhos = await readGeodataJson(root, VIZINHOS_SEGMENTS, read);

    return buildWithNeighbours(root, sudene, vizinhos);
  } catch (error) {
    return {
      geometry: logFailure(
        root,
        error instanceof Error ? error.message : String(error),
      ),
      complete: false,
    };
  }
};

/**
 * Geometria do mapa de UFs do Inova Cultura, lida de `root` (por padrão
 * `GEODATA_DIR`). Devolve null, sem lançar, quando falta o arquivo da Sudene.
 *
 * @example await loadInovaUfMap("/srv/geodata") // { width: 600, height: 720, ufs: [...], backdrop: "..." }
 */
export const loadInovaUfMap = (
  root: string | undefined = process.env.GEODATA_DIR,
  read?: GeodataReader,
): Promise<UfMapGeometry | null> => {
  if (!root) return Promise.resolve(logFailure(root, "root_not_configured"));
  const cached = cache.get(root);

  if (cached) return cached;
  const pending = buildFromFiles(root, read).then(({ geometry, complete }) => {
    if (!complete) cache.delete(root);

    return geometry;
  });
  cache.set(root, pending);

  return pending;
};

/** Esvazia o cache de geometria; só os testes precisam. Example: `resetInovaUfMapCache()`. */
export const resetInovaUfMapCache = (): void => {
  cache.clear();
};
