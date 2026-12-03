import path from "node:path";

export type GeodataFile = { absolutePath: string; contentType: string };

// Só o que scripts/geodata escreve: JSON, GeoJSON e o PNG da aridez.
const CONTENT_TYPE_BY_EXTENSION: Record<string, string> = {
  ".json": "application/json",
  ".geojson": "application/geo+json",
  ".png": "image/png",
};

// O build escreve o relatório de problemas na mesma pasta (vira o PDF da
// equipe de dados); não é dado do mapa e não sai pela rota.
const PRIVATE_FILE_NAMES = new Set(["data-issues.json"]);

function isPrivateFile(absolutePath: string): boolean {
  return PRIVATE_FILE_NAMES.has(path.basename(absolutePath).toLowerCase());
}

function isSafeSegment(segment: string): boolean {
  if (segment === "" || segment === "." || segment === "..") return false;

  return !/[/\\\0]/.test(segment);
}

function isInside(root: string, candidate: string): boolean {
  return candidate.startsWith(root.endsWith(path.sep) ? root : root + path.sep);
}

/**
 * Reads a JSON file under GEODATA_DIR on the server, or `null` when there is no
 * such file. Injected into `src/features` loaders, which never touch the disk
 * (implementation: `readGeodataJson` in `src/lib/geodataReader.ts`).
 * Example: `await read(["vector", "ucs", "261928.geojson"])`.
 */
export type GeodataJsonReader = (segments: string[]) => Promise<unknown | null>;

/**
 * Maps URL segments to a file under `root`, or `null` when the path could leave
 * the directory, points at a type the map does not need or names a private
 * file (`data-issues.json`).
 * Example: `resolveGeodataFile("/g", ["vector", "pib.geojson"])`.
 */
export function resolveGeodataFile(
  root: string,
  segments: string[],
): GeodataFile | null {
  if (segments.length === 0 || !segments.every(isSafeSegment)) return null;

  const absoluteRoot = path.resolve(root);
  const absolutePath = path.resolve(absoluteRoot, ...segments);

  // WARNING: segment checks above already block traversal; this prefix check is
  // the last line of defence for the filesystem boundary. Do not drop it.
  if (!isInside(absoluteRoot, absolutePath)) return null;
  if (isPrivateFile(absolutePath)) return null;

  const contentType =
    CONTENT_TYPE_BY_EXTENSION[path.extname(absolutePath).toLowerCase()];

  return contentType ? { absolutePath, contentType } : null;
}

/** Validator that changes whenever the file is regenerated. Example: `"10-1700000000000"`. */
export function geodataEtag(size: number, mtimeMs: number): string {
  return `"${size}-${Math.trunc(mtimeMs)}"`;
}

/**
 * Se o `If-None-Match` do cliente aceita o `etag` atual. WHY: o Nginx na frente
 * enfraquece o ETag ao comprimir (`W/"..."`) e o cliente pode mandar vários
 * validadores; a comparação de GET é fraca e por lista.
 * Example: `etagMatches('W/"10-1", "9-2"', '"10-1"')` is `true`.
 */
export function etagMatches(ifNoneMatch: string | null, etag: string): boolean {
  if (!ifNoneMatch) return false;
  if (ifNoneMatch.trim() === "*") return true;

  return ifNoneMatch
    .split(",")
    .some((candidate) => candidate.trim().replace(/^W\//, "") === etag);
}

function acceptsGzip(acceptEncoding: string | null): boolean {
  if (!acceptEncoding) return false;

  return acceptEncoding.split(",").some((entry) => {
    const [coding, ...params] = entry.trim().toLowerCase().split(";");
    const quality = params.find((param) => param.trim().startsWith("q="));

    return (
      coding.trim() === "gzip" && Number(quality?.trim().slice(2) ?? 1) > 0
    );
  });
}

/**
 * Decides whether the response body goes out gzipped: only text formats
 * (JSON/GeoJSON) and only when the client advertises gzip. PNG is already
 * compressed, so gzip would just burn CPU.
 * Example: `shouldGzip("application/geo+json", "gzip, br")` is `true`.
 */
export function shouldGzip(
  contentType: string,
  acceptEncoding: string | null,
): boolean {
  if (!contentType.includes("json")) return false;

  return acceptsGzip(acceptEncoding);
}
