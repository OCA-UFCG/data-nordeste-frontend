import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readGeodataJson } from "@/features/geodata/readGeodataJson";

const ROOT = "/geo";
const FILE = path.resolve(ROOT, "vector", "uf.geojson");
const VALID = JSON.stringify({ type: "FeatureCollection", features: [] });

const readFrom =
  (content: string) =>
  async (absolutePath: string): Promise<string> => {
    if (absolutePath !== FILE) throw new Error(`missing ${absolutePath}`);

    return content;
  };

describe("readGeodataJson", () => {
  it("returns the parsed FeatureCollection", async () => {
    const result = await readGeodataJson(
      ROOT,
      ["vector", "uf.geojson"],
      readFrom(VALID),
    );

    expect(result).toEqual({ type: "FeatureCollection", features: [] });
  });

  it("returns null without a root", async () => {
    expect(
      await readGeodataJson(
        undefined,
        ["vector", "uf.geojson"],
        readFrom(VALID),
      ),
    ).toBeNull();
  });

  it("returns null when the path is not an allowed geodata file", async () => {
    expect(
      await readGeodataJson(ROOT, ["..", "uf.geojson"], readFrom(VALID)),
    ).toBeNull();
  });

  it("returns null when the reader throws", async () => {
    const failing = async (): Promise<string> => {
      throw new Error("ENOENT");
    };

    expect(
      await readGeodataJson(ROOT, ["vector", "uf.geojson"], failing),
    ).toBeNull();
  });

  it("returns null for invalid JSON", async () => {
    expect(
      await readGeodataJson(ROOT, ["vector", "uf.geojson"], readFrom("{")),
    ).toBeNull();
  });

  it("returns null when the JSON is not a FeatureCollection", async () => {
    const feature = JSON.stringify({ type: "Feature", features: [] });

    expect(
      await readGeodataJson(ROOT, ["vector", "uf.geojson"], readFrom(feature)),
    ).toBeNull();
  });

  it("returns null when features is not an array", async () => {
    const broken = JSON.stringify({ type: "FeatureCollection", features: {} });

    expect(
      await readGeodataJson(ROOT, ["vector", "uf.geojson"], readFrom(broken)),
    ).toBeNull();
  });

  it.skipIf(
    !existsSync(
      path.join(process.cwd(), "geodata", "vector", "estados_sudene.geojson"),
    ),
  )("reads the real Sudene file when it exists locally", async () => {
    const result = await readGeodataJson(path.join(process.cwd(), "geodata"), [
      "vector",
      "estados_sudene.geojson",
    ]);

    expect(result?.type).toBe("FeatureCollection");
  });
});
