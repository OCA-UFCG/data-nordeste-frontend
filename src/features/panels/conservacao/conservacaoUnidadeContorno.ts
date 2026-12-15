// Contorno da UC no card "Delimitação territorial". O mapa lê o GeoJSON de
// `vector/ucs/<cd_cnuc>.geojson` pela rota de geodados; o servidor só diz se o
// arquivo existe e onde enquadrar.

// Sudoeste e nordeste, em lon/lat (o formato do MapLibre).
export type UcBounds = [[number, number], [number, number]];

export type UcContorno = { bounds: UcBounds };

type LonLat = number[];
type Ring = LonLat[];
type Polygon = Ring[];

/**
 * Caminho do arquivo da UC no GEODATA_DIR (gerado por `scripts/geodata`).
 *
 * @example ucContornoSegments("261928") // ["vector", "ucs", "261928.geojson"]
 */
export const ucContornoSegments = (cdCnuc: string): string[] => [
  "vector",
  "ucs",
  `${cdCnuc}.geojson`,
];

type GeoGeometry = { type?: unknown; coordinates?: unknown };
type GeoCollection = { features: { geometry?: GeoGeometry | null }[] };

const isCollection = (value: unknown): value is GeoCollection =>
  typeof value === "object" &&
  value !== null &&
  (value as { type?: unknown }).type === "FeatureCollection" &&
  Array.isArray((value as { features?: unknown }).features);

const geometryPolygons = (geometry: GeoGeometry | null | undefined) => {
  if (geometry?.type === "Polygon") return [geometry.coordinates as Polygon];
  if (geometry?.type === "MultiPolygon") {
    return geometry.coordinates as Polygon[];
  }

  return [];
};

const collectionPoints = (collection: unknown): LonLat[] =>
  isCollection(collection)
    ? collection.features.flatMap((feature) =>
        geometryPolygons(feature.geometry).flat(2),
      )
    : [];

/**
 * Enquadramento da UC, com todas as partes dela. Null sem polígono.
 *
 * @example buildUcContorno(geojson)?.bounds // [[-35.2, -8.1], [-34.9, -7.7]]
 */
export const buildUcContorno = (collection: unknown): UcContorno | null => {
  const points = collectionPoints(collection);

  if (!points.length) return null;

  // WARNING: sem `Math.min(...pontos)`. Espalhar dezenas de milhares de
  // vértices como argumentos estoura a pilha ("Maximum call stack size").
  const bounds = points.reduce<UcBounds>(
    ([[west, south], [east, north]], [lon, lat]) => [
      [Math.min(west, lon), Math.min(south, lat)],
      [Math.max(east, lon), Math.max(north, lat)],
    ],
    [
      [Infinity, Infinity],
      [-Infinity, -Infinity],
    ],
  );

  return { bounds };
};
