// Silhueta da UC no card "Delimitação territorial": projeta o GeoJSON de
// `vector/ucs/<cd_cnuc>.geojson`, encaixa num viewBox e simplifica, para o
// navegador receber um caminho SVG pequeno mesmo da UC de 1,9 MB.

export type UcContorno = { viewBox: string; d: string };

type LonLat = number[];
type Ring = LonLat[];
type Polygon = Ring[];
type XY = { x: number; y: number };
type Bounds = { west: number; east: number; south: number; north: number };

// O lado maior da silhueta, em unidades do viewBox.
const BOX_SIDE = 1000;

// Douglas-Peucker em unidades do viewBox: meio ponto num lado de 1000 some na
// tela, em qualquer tamanho de UC.
const SIMPLIFY_TOLERANCE = 0.5;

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

const collectionRings = (collection: unknown): Ring[] =>
  isCollection(collection)
    ? collection.features.flatMap((feature) =>
        geometryPolygons(feature.geometry).flat(),
      )
    : [];

const EMPTY_BOUNDS: Bounds = {
  west: Infinity,
  east: -Infinity,
  south: Infinity,
  north: -Infinity,
};

// WARNING: sem `Math.min(...pontos)`. Espalhar dezenas de milhares de
// vértices como argumentos estoura a pilha ("Maximum call stack size").
const ringsBounds = (rings: readonly Ring[]): Bounds =>
  rings.flat().reduce(
    (bounds, [lon, lat]) => ({
      west: Math.min(bounds.west, lon),
      east: Math.max(bounds.east, lon),
      south: Math.min(bounds.south, lat),
      north: Math.max(bounds.north, lat),
    }),
    EMPTY_BOUNDS,
  );

// Equirretangular com o cosseno da latitude média: na escala de uma UC a
// distorção não aparece. O norte fica em cima (y cresce para o sul).
const fitProjection = (bounds: Bounds) => {
  const midLat = ((bounds.north + bounds.south) / 2) * (Math.PI / 180);
  const xScale = Math.cos(midLat);
  const width = (bounds.east - bounds.west) * xScale;
  const height = bounds.north - bounds.south;
  const scale = BOX_SIDE / Math.max(width, height);

  return {
    width: width * scale,
    height: height * scale,
    project: ([lon, lat]: LonLat): XY => ({
      x: (lon - bounds.west) * xScale * scale,
      y: (bounds.north - lat) * scale,
    }),
  };
};

const segmentDistance = (point: XY, start: XY, end: XY): number => {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const t = lengthSquared
    ? ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared
    : 0;
  const clamped = Math.max(0, Math.min(1, t));

  return Math.hypot(
    point.x - start.x - clamped * dx,
    point.y - start.y - clamped * dy,
  );
};

const farthestBetween = (points: XY[], first: number, last: number) => {
  let index = -1;
  let distance = SIMPLIFY_TOLERANCE;

  for (let i = first + 1; i < last; i += 1) {
    const current = segmentDistance(points[i], points[first], points[last]);

    if (current > distance) [index, distance] = [i, current];
  }

  return index;
};

// PERF: Douglas-Peucker com pilha, não recursão: a UC mais detalhada tem
// dezenas de milhares de vértices num anel.
const simplify = (points: XY[]): XY[] => {
  const keep = points.map((_, i) => i === 0 || i === points.length - 1);
  const stack: [number, number][] = [[0, points.length - 1]];

  while (stack.length) {
    const [first, last] = stack.pop() as [number, number];
    const index = farthestBetween(points, first, last);

    if (index < 0) continue;
    keep[index] = true;
    stack.push([first, index], [index, last]);
  }

  return points.filter((_, i) => keep[i]);
};

// 1 casa basta num viewBox de 1000; `String(-0)` já sai "0".
const coordinate = (value: number): string =>
  String(Math.round(value * 10) / 10);

const ringPath = (points: XY[]): string =>
  `${points
    .map(({ x, y }, i) => `${i ? "L" : "M"}${coordinate(x)} ${coordinate(y)}`)
    .join("")}Z`;

// O GeoJSON repete o primeiro ponto no fim; o `Z` já fecha o anel.
const openRing = (points: XY[]): XY[] => points.slice(0, -1);

/**
 * Silhueta SVG da UC: `viewBox` com a proporção do contorno (lado maior 1000)
 * e um caminho com todos os anéis (partes e buracos; desenhe com
 * `fill-rule="evenodd"`). Null sem polígono.
 *
 * @example buildUcContorno(geojson)?.viewBox // "0 0 1000 500"
 */
export const buildUcContorno = (collection: unknown): UcContorno | null => {
  const rings = collectionRings(collection).filter((ring) => ring.length >= 4);

  if (!rings.length) return null;
  const projection = fitProjection(ringsBounds(rings));
  const paths = rings
    .map((ring) => openRing(simplify(ring.map(projection.project))))
    .filter((points) => points.length >= 3)
    .map(ringPath);

  return paths.length
    ? {
        viewBox: `0 0 ${coordinate(projection.width)} ${coordinate(projection.height)}`,
        d: paths.join(""),
      }
    : null;
};
