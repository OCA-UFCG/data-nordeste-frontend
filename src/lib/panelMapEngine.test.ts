import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createPanelMapEngine,
  type IndicatorPaint,
  type PanelMapEngineOptions,
} from "@/lib/panelMapEngine";

type Listener = () => void;

/**
 * Só o que `createPanelMapEngine` usa do MapLibre no `new Map` e na montagem.
 * `fire` dispara os eventos `once` registrados, como o mapa real faria.
 */
class MaplibreMountFake {
  static last: MaplibreMountFake;
  readonly addControl = vi.fn();
  readonly remove = vi.fn();
  readonly on = vi.fn((type: string, callback: Listener) => {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), callback]);
  });
  readonly setLayoutProperty = vi.fn();
  readonly setPaintProperty = vi.fn();
  readonly setFilter = vi.fn();
  readonly getZoom = () => 5;

  // Largura do quadro do card no desktop: as siglas saem com 13 px.
  containerWidth = 598;
  readonly getContainer = () => ({ clientWidth: this.containerWidth });
  private readonly listeners = new Map<string, Listener[]>();

  constructor() {
    MaplibreMountFake.last = this;
  }

  readonly once = vi.fn((type: string, callback: Listener) => {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), callback]);
  });

  fire(type: string): void {
    this.listeners.get(type)?.forEach((callback) => callback());
  }
}

class NavigationControlFake {}

// Marcador DOM do MapLibre: guarda o elemento, o ponto e se foi removido.
class MarkerFake {
  static instances: MarkerFake[] = [];
  lngLat: [number, number] | null = null;
  added = false;
  readonly remove = vi.fn(() => {
    this.added = false;
  });

  constructor(readonly options: { element: HTMLElement }) {
    MarkerFake.instances.push(this);
  }

  getElement(): HTMLElement {
    return this.options.element;
  }

  setLngLat(lngLat: [number, number]): this {
    this.lngLat = lngLat;

    return this;
  }

  addTo(): this {
    this.added = true;

    return this;
  }
}

class ScaleControlFake {}

vi.mock("maplibre-gl", () => ({
  Map: MaplibreMountFake,
  NavigationControl: NavigationControlFake,
  ScaleControl: ScaleControlFake,
  Marker: MarkerFake,
}));

const CONTAINER = document.createElement("div");

function engineOptions(
  onReady: PanelMapEngineOptions["onReady"],
  overrides: Partial<PanelMapEngineOptions> = {},
): PanelMapEngineOptions {
  return {
    basemap: "padrao",
    municipal: true,
    cooperative: true,
    onReady,
    onError: vi.fn(),
    ...overrides,
  };
}

async function mountEngine(overrides: Partial<PanelMapEngineOptions> = {}) {
  const onReady = vi.fn<PanelMapEngineOptions["onReady"]>();
  const destroy = createPanelMapEngine(
    CONTAINER,
    engineOptions(onReady, overrides),
  );

  await vi.waitFor(() => expect(MaplibreMountFake.last).toBeDefined());
  await vi.waitFor(() =>
    expect(MaplibreMountFake.last.once).toHaveBeenCalled(),
  );

  return { map: MaplibreMountFake.last, onReady, destroy };
}

afterEach(() => {
  vi.clearAllMocks();
  MarkerFake.instances = [];
});

describe("createPanelMapEngine", () => {
  // O `load` espera os ladrilhos do basemap; o mapa ficava sem coropleta por
  // segundos mesmo com o estilo e as camadas prontos.
  it("fica pronto quando o estilo carrega, sem esperar o load dos ladrilhos", async () => {
    const { map, onReady } = await mountEngine();

    expect(onReady).not.toHaveBeenCalled();

    map.fire("style.load");

    expect(onReady).toHaveBeenCalledTimes(1);
    expect(map.once).not.toHaveBeenCalledWith("load", expect.anything());
  });

  it("monta os botões de zoom com a bússola e a barra de escala", async () => {
    const { map } = await mountEngine();
    const controls = map.addControl.mock.calls.map(([control]) => control);

    expect(controls).toEqual([
      expect.any(NavigationControlFake),
      expect.any(ScaleControlFake),
    ]);
  });

  it("não chama onReady se o mapa foi desmontado antes do estilo", async () => {
    const { map, onReady, destroy } = await mountEngine();

    destroy();
    map.fire("style.load");

    expect(map.remove).toHaveBeenCalledTimes(1);
    expect(onReady).not.toHaveBeenCalled();
  });
});

describe("controles do mapa", () => {
  it("controls: false não adiciona nenhum controle", async () => {
    const { map } = await mountEngine({ controls: false });

    expect(map.addControl).not.toHaveBeenCalled();
  });

  it("sem controls, o padrão adiciona os dois (zoom e escala)", async () => {
    const { map } = await mountEngine();

    expect(map.addControl).toHaveBeenCalledTimes(2);
  });
});

describe("modo chapado no motor", () => {
  const INDICATOR: IndicatorPaint = {
    color: ["get", "cor"],
    outline: { color: "#000000", widthPx: 1 },
    stateOutline: { color: "#000000", widthPx: 1 },
    area: "nordeste",
  };

  it("trocar o basemap não lança erro quando flat (as camadas não existem)", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");

    expect(() => onReady.mock.calls[0][0].setBasemap("satelite")).not.toThrow();
    expect(map.setLayoutProperty).not.toHaveBeenCalled();
  });

  it("setIndicatorPaint aplica o chapado: opacidade 1 e contorno branco", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");
    onReady.mock.calls[0][0].setIndicatorPaint(INDICATOR);

    expect(map.setPaintProperty).toHaveBeenCalledWith(
      "indicator-fill",
      "fill-opacity",
      1,
    );
    expect(map.setPaintProperty).toHaveBeenCalledWith(
      "state-outline",
      "line-color",
      "#ffffff",
    );
  });

  it("sem flat, setIndicatorPaint não mexe na opacidade do preenchimento", async () => {
    const { map, onReady } = await mountEngine();

    map.fire("style.load");
    onReady.mock.calls[0][0].setIndicatorPaint(INDICATOR);

    expect(map.setPaintProperty).not.toHaveBeenCalledWith(
      "indicator-fill",
      "fill-opacity",
      1,
    );
  });
});

describe("siglas dos estados", () => {
  const NORDESTE = [
    { uf: "PE", lng: -37.6, lat: -8.4 },
    { uf: "BA", lng: -41.8, lat: -12.4 },
  ];

  it("cada sigla vira um marcador com o texto e o estilo do chapado", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");
    onReady.mock.calls[0][0].setStateLabels(NORDESTE);

    const [pe] = MarkerFake.instances;

    expect(
      MarkerFake.instances.map((marker) => marker.options.element.textContent),
    ).toEqual(["PE", "BA"]);
    expect(pe.lngLat).toEqual([-37.6, -8.4]);
    expect(pe.options.element.style.pointerEvents).toBe("none");
  });

  it("uma nova chamada remove os marcadores anteriores", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");
    const engine = onReady.mock.calls[0][0];
    engine.setStateLabels(NORDESTE);
    engine.setStateLabels([NORDESTE[0]]);

    const [first, second, third] = MarkerFake.instances;

    expect(first.remove).toHaveBeenCalledTimes(1);
    expect(second.remove).toHaveBeenCalledTimes(1);
    expect(third.added).toBe(true);
    expect(third.remove).not.toHaveBeenCalled();
  });

  it("ao redimensionar para um quadro estreito, as siglas caem para 9 px", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");
    onReady.mock.calls[0][0].setStateLabels(NORDESTE);
    map.containerWidth = 311;
    map.fire("resize");

    expect(
      MarkerFake.instances.map(
        (marker) => marker.options.element.style.fontSize,
      ),
    ).toEqual(["9px", "9px"]);
  });

  it("destroy remove as siglas que estão no mapa", async () => {
    const { map, onReady } = await mountEngine({ flat: true });

    map.fire("style.load");
    const engine = onReady.mock.calls[0][0];
    engine.setStateLabels(NORDESTE);
    engine.destroy();

    expect(MarkerFake.instances.every((marker) => !marker.added)).toBe(true);
  });
});
