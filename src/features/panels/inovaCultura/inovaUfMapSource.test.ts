import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  resetInovaUfMapCache,
  loadInovaUfMap,
} from "@/features/panels/inovaCultura/inovaUfMapSource";

const ROOT = path.resolve("/geo");
const SUDENE_PATH = path.join(ROOT, "vector", "estados_sudene.geojson");
const VIZINHOS_PATH = path.join(ROOT, "vector", "estados.geojson");

const SUDENE_JSON = JSON.stringify({
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { code: "AL", name: "Alagoas" },
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [-36, -10],
            [-35, -10],
            [-35, -9],
            [-36, -9],
            [-36, -10],
          ],
        ],
      },
    },
  ],
});

// Serve conteúdo de arquivos por caminho absoluto e anota cada leitura, para
// o teste provar que o cache evita reler.
class GeodataReaderFake {
  readonly reads: string[] = [];
  private readonly files: Map<string, string>;

  constructor(files: Map<string, string>) {
    this.files = files;
  }

  read = async (absolutePath: string): Promise<string> => {
    this.reads.push(absolutePath);
    const content = this.files.get(absolutePath);

    if (content === undefined) throw new Error(`ENOENT: ${absolutePath}`);

    return content;
  };
}

const fullFiles = (): Map<string, string> =>
  new Map([
    [SUDENE_PATH, SUDENE_JSON],
    [
      VIZINHOS_PATH,
      JSON.stringify({ type: "FeatureCollection", features: [] }),
    ],
  ]);

describe("loadInovaUfMap", () => {
  beforeEach(() => {
    resetInovaUfMapCache();
  });

  afterEach(() => {
    resetInovaUfMapCache();
    vi.restoreAllMocks();
  });

  it("builds the geometry from the Sudene and neighbour files", async () => {
    const geometry = await loadInovaUfMap(
      ROOT,
      new GeodataReaderFake(fullFiles()).read,
    );

    expect(geometry?.ufs.map((uf) => uf.uf)).toEqual(["AL"]);
  });

  it("memoizes the successful load per root", async () => {
    const fake = new GeodataReaderFake(fullFiles());
    const first = await loadInovaUfMap(ROOT, fake.read);
    const second = await loadInovaUfMap(ROOT, fake.read);

    expect(second).toBe(first);
    expect(fake.reads).toHaveLength(2);
  });

  it("does not memoize a failure, so a later load can succeed", async () => {
    const empty = new GeodataReaderFake(new Map());
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(await loadInovaUfMap(ROOT, empty.read)).toBeNull();
    const retry = new GeodataReaderFake(fullFiles());

    expect(await loadInovaUfMap(ROOT, retry.read)).not.toBeNull();
  });

  it("logs a structured failure and returns null when the Sudene file is missing", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const fake = new GeodataReaderFake(new Map());

    expect(await loadInovaUfMap(ROOT, fake.read)).toBeNull();
    expect(spy).toHaveBeenCalledWith(
      JSON.stringify({
        event: "inova_cultura_geodata_failed",
        root: ROOT,
        reason: "sudene_file_missing_or_invalid",
      }),
    );
  });

  it("returns null and logs when the root is not configured", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(await loadInovaUfMap(undefined)).toBeNull();
    expect(spy).toHaveBeenCalledWith(
      expect.stringContaining('"reason":"root_not_configured"'),
    );
  });

  it("never throws when the geometry is invalid, and logs the reason", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const emptySudene = new Map([
      [
        SUDENE_PATH,
        JSON.stringify({ type: "FeatureCollection", features: [] }),
      ],
    ]);

    expect(
      await loadInovaUfMap(ROOT, new GeodataReaderFake(emptySudene).read),
    ).toBeNull();
    expect(spy).toHaveBeenCalledWith(expect.stringContaining("has 0 features"));
  });
});
