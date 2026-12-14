import { describe, expect, it, vi } from "vitest";

import {
  WORLD_MAP_LAYER,
  WORLD_MAP_SOURCE,
} from "@/lib/worldMap/worldMapStyle";
import {
  createWorldMapEngine,
  type WorldMapEngine,
  type WorldMapHover,
} from "@/lib/worldMapEngine";

type Listener = (event?: unknown) => void;

/** Só o que `createWorldMapEngine` usa do MapLibre; `fire` dispara os eventos. */
class WorldMaplibreFake {
  static last: WorldMaplibreFake | null = null;
  readonly addControl = vi.fn();
  readonly remove = vi.fn();
  readonly setLayoutProperty = vi.fn();
  readonly setPaintProperty = vi.fn();
  readonly setFeatureState = vi.fn();
  readonly setData = vi.fn();
  readonly getSource = vi.fn(() => ({ setData: this.setData }));
  readonly canvas = { style: { cursor: "" } };
  readonly getCanvas = () => this.canvas;
  private readonly listeners = new Map<string, Listener[]>();

  constructor(readonly options: Record<string, unknown>) {
    WorldMaplibreFake.last = this;
  }

  readonly on = vi.fn((type: string, layer: string, callback: Listener) => {
    const key = `${type}:${layer}`;

    this.listeners.set(key, [...(this.listeners.get(key) ?? []), callback]);
  });

  readonly once = vi.fn((type: string, callback: Listener) => {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), callback]);
  });

  fire(key: string, event?: unknown): void {
    this.listeners.get(key)?.forEach((callback) => callback(event));
  }
}

function lastMap(): WorldMaplibreFake {
  if (!WorldMaplibreFake.last) throw new Error("O mapa ainda não foi criado.");

  return WorldMaplibreFake.last;
}

vi.mock("maplibre-gl", () => ({
  Map: WorldMaplibreFake,
  NavigationControl: class {},
  ScaleControl: class {},
}));

// Monta o motor e espera o `import("maplibre-gl")` e o `style.load`.
async function readyEngine(cooperative = true): Promise<WorldMapEngine> {
  const onReady = vi.fn<(engine: WorldMapEngine) => void>();

  // O fake do teste anterior não pode passar por este mapa.
  WorldMaplibreFake.last = null;
  createWorldMapEngine(document.createElement("div"), {
    basemap: "padrao",
    cooperative,
    onReady,
    onError: vi.fn(),
  });
  await vi.waitFor(() => expect(lastMap().once).toHaveBeenCalled());
  lastMap().fire("style.load");

  return onReady.mock.calls[0][0];
}

const mousemove = (iso: string) => ({
  features: [{ properties: { name: iso } }],
  point: { x: 40, y: 30 },
});

describe("createWorldMapEngine", () => {
  it("nasce com os gestos cooperativos e o +/− dos outros painéis", async () => {
    await readyEngine();
    const map = lastMap();

    expect(map.options).toMatchObject({
      cooperativeGestures: true,
      preserveDrawingBuffer: true,
      renderWorldCopies: false,
    });
    expect(map.addControl).toHaveBeenCalledTimes(2);
  });

  it("troca o basemap pela visibilidade das camadas", async () => {
    const engine = await readyEngine();

    engine.setBasemap("satelite");

    expect(lastMap().setLayoutProperty).toHaveBeenCalledWith(
      "basemap-satelite",
      "visibility",
      "visible",
    );
    expect(lastMap().setLayoutProperty).toHaveBeenCalledWith(
      "basemap-padrao",
      "visibility",
      "none",
    );
  });

  it("grava a malha na fonte e a cor no preenchimento", async () => {
    const engine = await readyEngine();
    const countries = { type: "FeatureCollection" as const, features: [] };

    engine.setCountries(countries);
    engine.setFillColor("#d9d9d9");

    expect(lastMap().getSource).toHaveBeenCalledWith(WORLD_MAP_SOURCE);
    expect(lastMap().setData).toHaveBeenCalledWith(countries);
    expect(lastMap().setPaintProperty).toHaveBeenCalledWith(
      WORLD_MAP_LAYER.fill,
      "fill-color",
      "#d9d9d9",
    );
  });

  it("acende o país sob o ponteiro e avisa o código e a posição", async () => {
    const engine = await readyEngine();
    const onHover = vi.fn<(hover: WorldMapHover | null) => void>();
    const map = lastMap();

    engine.onHover(onHover);
    map.fire(`mousemove:${WORLD_MAP_LAYER.fill}`, mousemove("156"));
    map.fire(`mousemove:${WORLD_MAP_LAYER.fill}`, mousemove("076"));

    expect(onHover).toHaveBeenLastCalledWith({ iso: "076", x: 40, y: 30 });
    expect(map.setFeatureState).toHaveBeenCalledWith(
      { source: WORLD_MAP_SOURCE, id: "156" },
      { hover: false },
    );
    expect(map.setFeatureState).toHaveBeenLastCalledWith(
      { source: WORLD_MAP_SOURCE, id: "076" },
      { hover: true },
    );
  });

  it("apaga o hover quando o ponteiro sai dos países", async () => {
    const engine = await readyEngine();
    const onHover = vi.fn<(hover: WorldMapHover | null) => void>();
    const map = lastMap();

    engine.onHover(onHover);
    map.fire(`mousemove:${WORLD_MAP_LAYER.fill}`, mousemove("156"));
    map.fire(`mouseleave:${WORLD_MAP_LAYER.fill}`);

    expect(onHover).toHaveBeenLastCalledWith(null);
    expect(map.canvas.style.cursor).toBe("");
  });
});
