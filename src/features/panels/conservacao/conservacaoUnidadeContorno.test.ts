import { describe, expect, it } from "vitest";
import {
  buildUcContorno,
  ucContornoSegments,
} from "@/features/panels/conservacao/conservacaoUnidadeContorno";

type Ring = number[][];

// Anel lon/lat começando no canto noroeste (vira o 0,0 do SVG, norte em cima).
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

const polygon = (...rings: Ring[]) =>
  collection({ type: "Polygon", coordinates: rings });

const moves = (d: string) => d.match(/M/g)?.length ?? 0;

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
  it("fits a square on the equator into 1000 units", () => {
    expect(buildUcContorno(polygon(box(0, 0, 1, 1)))).toEqual({
      viewBox: "0 0 1000 1000",
      d: "M0 0L1000 0L1000 1000L0 1000Z",
    });
  });

  it("keeps the proportion of a wide unit", () => {
    expect(buildUcContorno(polygon(box(0, 0, 2, 1)))?.viewBox).toBe(
      "0 0 1000 500",
    );
  });

  it("narrows the longitude by the latitude", () => {
    expect(buildUcContorno(polygon(box(0, -60.5, 1, -59.5)))?.viewBox).toBe(
      "0 0 500 1000",
    );
  });

  it("drops collinear points", () => {
    const ring = [
      [0, 1],
      [0.5, 1],
      [1, 1],
      [1, 0],
      [0, 0],
      [0, 1],
    ];

    expect(buildUcContorno(polygon(ring))?.d).toBe(
      "M0 0L1000 0L1000 1000L0 1000Z",
    );
  });

  it("draws every part of a multipolygon", () => {
    const multi = collection({
      type: "MultiPolygon",
      coordinates: [[box(0, 0, 1, 1)], [box(2, 0, 3, 1)]],
    });

    expect(moves(buildUcContorno(multi)?.d ?? "")).toBe(2);
  });

  it("keeps the holes as extra rings", () => {
    const withHole = polygon(box(0, 0, 1, 1), box(0.25, 0.25, 0.75, 0.75));

    expect(moves(buildUcContorno(withHole)?.d ?? "")).toBe(2);
  });

  // 0,0003° (~33 m), a menor UC do banco tem 0,11 ha.
  it("still fills the box for a tiny unit", () => {
    expect(buildUcContorno(polygon(box(0, 0, 0.0003, 0.0003)))?.viewBox).toBe(
      "0 0 1000 1000",
    );
  });

  // A UC mais detalhada do arquivo (Parque Estadual das Águas) tem 1,9 MB.
  it("handles a ring with 200 thousand vertices", () => {
    const circle = Array.from({ length: 200_000 }, (_, i) => {
      const angle = (2 * Math.PI * i) / 200_000;

      return [Math.cos(angle), Math.sin(angle)];
    });
    const contorno = buildUcContorno(polygon([...circle, circle[0]]));

    expect(contorno?.viewBox).toBe("0 0 1000 1000");
    expect(contorno?.d.length).toBeLessThan(20_000);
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
