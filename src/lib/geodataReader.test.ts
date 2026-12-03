// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createGeodataJsonReader } from "@/lib/geodataReader";

let root: string;

beforeEach(async () => {
  root = await mkdtemp(path.join(tmpdir(), "geodata-"));
  await mkdir(path.join(root, "vector", "ucs"), { recursive: true });
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe("createGeodataJsonReader", () => {
  it("reads a JSON file under the root", async () => {
    await writeFile(
      path.join(root, "vector", "ucs", "261928.geojson"),
      '{"type":"FeatureCollection","features":[]}',
    );

    await expect(
      createGeodataJsonReader(root)(["vector", "ucs", "261928.geojson"]),
    ).resolves.toEqual({ type: "FeatureCollection", features: [] });
  });

  it("returns null without a root", async () => {
    await expect(
      createGeodataJsonReader(undefined)(["vector", "ucs", "261928.geojson"]),
    ).resolves.toBeNull();
  });

  it("returns null for a missing file", async () => {
    await expect(
      createGeodataJsonReader(root)(["vector", "ucs", "999.geojson"]),
    ).resolves.toBeNull();
  });

  it("returns null for a path that leaves the root", async () => {
    await expect(
      createGeodataJsonReader(root)(["..", "x.json"]),
    ).resolves.toBeNull();
  });

  it("throws on invalid JSON, naming the file", async () => {
    await writeFile(path.join(root, "vector", "ucs", "1.geojson"), "{nope");

    await expect(
      createGeodataJsonReader(root)(["vector", "ucs", "1.geojson"]),
    ).rejects.toThrow(/1\.geojson/);
  });
});
