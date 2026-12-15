import { beforeEach, describe, expect, it, vi } from "vitest";

import { createUcMapEngine, type UcMapEngine } from "@/lib/ucMapEngine";

/** Só o que `createUcMapEngine` usa do MapLibre. */
class UcMaplibreFake {
  static last: UcMaplibreFake | null = null;
  readonly addControl = vi.fn();
  readonly remove = vi.fn();
  readonly setLayoutProperty = vi.fn();

  // Por nome: ouvir o evento errado do MapLibre tem de quebrar o teste.
  readonly listeners: Record<string, (event: object) => void> = {};
  readonly on = vi.fn((name: string, callback: (event: object) => void) => {
    this.listeners[name] = callback;
  });

  readonly once = this.on;
  styleLoaded = () => this.listeners["style.load"]({});
  failSource = (event: object) => this.listeners.error(event);

  constructor(readonly options: Record<string, unknown>) {
    UcMaplibreFake.last = this;
  }
}

vi.mock("maplibre-gl", () => ({
  Map: UcMaplibreFake,
  NavigationControl: class {},
  ScaleControl: class {},
}));

const OPTIONS = {
  ucUrl: "/api/geodata/vector/ucs/261928.geojson",
  divisasUrl: "/api/geodata/vector/divisas_municipais.geojson",
  bounds: [
    [-35.2, -8.1],
    [-34.9, -7.7],
  ] as [[number, number], [number, number]],
  basemap: "padrao" as const,
  cooperative: true,
};

async function mounted() {
  const onReady = vi.fn<(engine: UcMapEngine) => void>();
  const onError = vi.fn();
  const destroy = createUcMapEngine(document.createElement("div"), {
    ...OPTIONS,
    onReady,
    onError,
  });

  await vi.waitFor(() =>
    expect(UcMaplibreFake.last?.listeners["style.load"]).toBeDefined(),
  );

  return {
    map: UcMaplibreFake.last as UcMaplibreFake,
    destroy,
    onReady,
    onError,
  };
}

describe("createUcMapEngine", () => {
  // O fake do teste anterior não pode passar por este mapa.
  beforeEach(() => {
    UcMaplibreFake.last = null;
  });

  it("frames the unit with the gestures and controls of the other maps", async () => {
    const { map } = await mounted();

    expect(map.options).toMatchObject({
      bounds: OPTIONS.bounds,
      fitBoundsOptions: { maxZoom: 16 },
      cooperativeGestures: true,
      preserveDrawingBuffer: true,
    });
    expect(map.addControl).toHaveBeenCalledTimes(2);
  });

  it("draws the municipal borders over the unit", async () => {
    const { map } = await mounted();
    const style = map.options.style as {
      sources: Record<string, unknown>;
      layers: { id: string; paint?: object }[];
    };

    expect(style.sources).toMatchObject({
      "uc": { data: OPTIONS.ucUrl },
      "divisas": { data: OPTIONS.divisasUrl },
      "basemap-satelite": { maxzoom: 17 },
    });
    expect(style.layers.slice(-3)).toMatchObject([
      { id: "uc-fill", paint: { "fill-color": "#9db360" } },
      { id: "divisas", paint: { "line-color": "#666666" } },
      { id: "uc-outline" },
    ]);
  });

  it("switches the basemap", async () => {
    const { map, onReady } = await mounted();

    map.styleLoaded();
    onReady.mock.calls[0][0].setBasemap("satelite");

    expect(map.setLayoutProperty).toHaveBeenCalledWith(
      "basemap-satelite",
      "visibility",
      "visible",
    );
  });

  it("fails when the unit outline does not load, not when a tile does", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { map, destroy, onError } = await mounted();

    map.failSource({ sourceId: "basemap-padrao", error: new Error("tile") });
    expect(onError).not.toHaveBeenCalled();
    map.failSource({ sourceId: "uc", error: new Error("404") });
    destroy();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(map.remove).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });

  it("keeps the map and logs when only the municipal borders fail", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { map, onError } = await mounted();

    map.failSource({ sourceId: "divisas", error: new Error("404") });

    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("uc_map_borders_failed"),
    );
    expect(onError).not.toHaveBeenCalled();
    expect(map.remove).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it("creates no map when destroyed before MapLibre loads", async () => {
    const destroy = createUcMapEngine(document.createElement("div"), {
      ...OPTIONS,
      onReady: vi.fn(),
      onError: vi.fn(),
    });

    destroy();
    await import("maplibre-gl");
    await new Promise((resolve) => setTimeout(resolve));

    expect(UcMaplibreFake.last).toBeNull();
  });

  it("does not report ready after being destroyed", async () => {
    const { map, destroy, onReady } = await mounted();

    destroy();
    map.styleLoaded();

    expect(map.remove).toHaveBeenCalledTimes(1);
    expect(onReady).not.toHaveBeenCalled();
  });
});
