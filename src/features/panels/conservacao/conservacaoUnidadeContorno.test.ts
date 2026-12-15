import { describe, expect, it } from "vitest";
import {
  buildUcContorno,
  ucContornoSegments,
} from "@/features/panels/conservacao/conservacaoUnidadeContorno";

type Ring = number[][];

const box = (
  west: number,
  south: number,
  east: number,
  north: number,
): Ring => [
  [west, north],
  [east, north],
  [east, south],
  [west, south],
  [west, north],
];

const collection = (geometry: object) => ({
  type: "FeatureCollection",
  features: [{ type: "Feature", properties: {}, geometry }],
});

describe("ucContornoSegments", () => {
  it("points at the unit file under vector/ucs", () => {
    expect(ucContornoSegments("261928")).toEqual([
      "vector",
      "ucs",
      "261928.geojson",
    ]);
  });
});

describe("buildUcContorno", () => {
  it("frames a polygon by its southwest and northeast corners", () => {
    const polygon = { type: "Polygon", coordinates: [box(-36, -9, -35, -7)] };

    expect(buildUcContorno(collection(polygon))).toEqual({
      bounds: [
        [-36, -9],
        [-35, -7],
      ],
    });
  });

  // Fernando de Noronha: partes a ~1.000 km umas das outras.
  it("frames every part of a multipolygon", () => {
    const multi = {
      type: "MultiPolygon",
      coordinates: [[box(-38, -8, -37, -7)], [box(-30, 0, -29, 1)]],
    };

    expect(buildUcContorno(collection(multi))?.bounds).toEqual([
      [-38, -8],
      [-29, 1],
    ]);
  });

  // A UC mais detalhada do arquivo (Parque Estadual das Águas) tem 1,9 MB:
  // `Math.min(...pontos)` estouraria a pilha.
  it("handles a ring with 200 thousand vertices", () => {
    const circle = Array.from({ length: 200_000 }, (_, i) => {
      const angle = (2 * Math.PI * i) / 200_000;

      return [Math.cos(angle), Math.sin(angle)];
    });
    const polygon = { type: "Polygon", coordinates: [circle] };

    expect(buildUcContorno(collection(polygon))?.bounds[1][0]).toBe(1);
  });

  it.each([
    ["an empty object", {}],
    ["null", null],
    ["an empty collection", { type: "FeatureCollection", features: [] }],
    ["a point", collection({ type: "Point", coordinates: [0, 0] })],
  ])("has no outline for %s", (_, input) => {
    expect(buildUcContorno(input)).toBeNull();
  });
});
