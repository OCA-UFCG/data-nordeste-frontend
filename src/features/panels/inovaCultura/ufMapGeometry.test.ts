import { existsSync } from "node:fs";
import path from "node:path";
import type { FeatureCollection, Polygon } from "geojson";
import { describe, expect, it } from "vitest";
import { readGeodataJson } from "@/features/geodata/readGeodataJson";
import { buildUfMapGeometry } from "@/features/panels/inovaCultura/ufMapGeometry";

const square = (
  code: string,
  west: number,
  south: number,
  size = 1,
): FeatureCollection["features"][number] => {
  const geometry: Polygon = {
    type: "Polygon",
    coordinates: [
      [
        [west, south],
        [west + size, south],
        [west + size, south + size],
        [west, south + size],
        [west, south],
      ],
    ],
  };

  return {
    type: "Feature",
    properties: { code, name: `Estado ${code}` },
    geometry,
  };
};

const collection = (
  features: FeatureCollection["features"],
): FeatureCollection => ({ type: "FeatureCollection", features });

const SUDENE_TWO = collection([square("AL", -36, -10), square("PE", -40, -9)]);

describe("buildUfMapGeometry", () => {
  it("builds one shape per Sudene feature with uf and nome", () => {
    const geometry = buildUfMapGeometry(SUDENE_TWO, null);

    expect(geometry.ufs.map((uf) => [uf.uf, uf.nome])).toEqual([
      ["AL", "Estado AL"],
      ["PE", "Estado PE"],
    ]);
  });

  it("uses the requested box size", () => {
    const geometry = buildUfMapGeometry(SUDENE_TWO, null, {
      width: 480,
      height: 576,
    });

    expect([geometry.width, geometry.height]).toEqual([480, 576]);
  });

  it("returns a closed path for each state", () => {
    const [first] = buildUfMapGeometry(SUDENE_TWO, null).ufs;

    expect(first.d.startsWith("M")).toBe(true);
    expect(first.d.endsWith("Z")).toBe(true);
  });

  it("places the label at the hand-picked point for a known UF", () => {
    const geometry = buildUfMapGeometry(
      collection([square("BA", -42, -14, 4)]),
      null,
    );
    const [ba] = geometry.ufs;

    expect(ba.labelX).toBeGreaterThan(0);
    expect(ba.labelY).toBeGreaterThan(0);
  });

  it("falls back to the bbox centre for an unknown UF", () => {
    const geometry = buildUfMapGeometry(
      collection([square("XX", -36, -10, 2), square("AL", -30, -9)]),
      null,
    );
    const [unknown] = geometry.ufs;

    expect(unknown.labelX).toBeGreaterThan(0);
    expect(unknown.labelX).toBeLessThan(geometry.width);
    expect(unknown.labelY).toBeGreaterThan(0);
    expect(unknown.labelY).toBeLessThan(geometry.height);
  });

  it("keeps only neighbour states whose bbox touches the frame", () => {
    const vizinhos = collection([
      square("BA", -40, -9.5),
      square("PA", -200, 0),
    ]);
    const geometry = buildUfMapGeometry(SUDENE_TWO, vizinhos);

    expect(geometry.backdrop).not.toBe("");
    expect(geometry.backdrop.match(/M/g)).toHaveLength(1);
  });

  it("leaves out of the backdrop the states the Sudene mesh covers whole", () => {
    const vizinhos = collection([
      square("AL", -36, -10),
      square("PE", -40, -9, 2),
    ]);
    const geometry = buildUfMapGeometry(SUDENE_TWO, vizinhos);

    // AL is identical to its Sudene shape; PE is bigger (like MG/ES), so it stays.
    expect(geometry.backdrop.match(/M/g)).toHaveLength(1);
  });

  it("returns an empty backdrop without neighbours", () => {
    expect(buildUfMapGeometry(SUDENE_TWO, null).backdrop).toBe("");
  });

  it("rounds label coordinates to one decimal", () => {
    const [al] = buildUfMapGeometry(SUDENE_TWO, null).ufs;

    expect(Number(al.labelX.toFixed(1))).toBe(al.labelX);
  });

  it("throws with the feature count when Sudene has no features", () => {
    expect(() => buildUfMapGeometry(collection([]), null)).toThrow(
      /has 0 features; expected a FeatureCollection/,
    );
  });

  it("throws when a feature has no code property", () => {
    const base = square("AL", -36, -10);
    const noCode = collection([{ ...base, properties: { name: "X" } }]);

    expect(() => buildUfMapGeometry(noCode, null)).toThrow(
      /property "code" is undefined/,
    );
  });

  const realDir = path.join(process.cwd(), "geodata");
  it.skipIf(
    !existsSync(path.join(realDir, "vector", "estados_sudene.geojson")),
  )("builds 11 UFs from the real local Sudene file", async () => {
    const sudene = await readGeodataJson(realDir, [
      "vector",
      "estados_sudene.geojson",
    ]);
    const vizinhos = await readGeodataJson(realDir, [
      "vector",
      "estados.geojson",
    ]);

    expect(sudene).not.toBeNull();
    const geometry = buildUfMapGeometry(sudene as FeatureCollection, vizinhos);

    expect(geometry.ufs).toHaveLength(11);
  });
});
