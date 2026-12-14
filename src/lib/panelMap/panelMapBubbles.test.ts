import type { Map as MaplibreMap } from "maplibre-gl";
import { describe, expect, it, vi } from "vitest";
import type { PlacedBubble } from "@/features/panelMap/mapBubbles";
import {
  bubbleFeatures,
  bubbleLayer,
  bubbleMarks,
} from "@/lib/panelMap/panelMapBubbles";

const PE: PlacedBubble = {
  code: "PE",
  lng: -37.6,
  lat: -8.4,
  radius: 29,
  label: "4",
};

describe("bubbleFeatures", () => {
  it("vira um ponto por círculo, com o raio para a camada ler", () => {
    const [feature] = bubbleFeatures([PE]).features;

    expect(feature.geometry.coordinates).toEqual([-37.6, -8.4]);
    expect(feature.properties).toEqual({ code: "PE", radius: 29 });
  });
});

describe("bubbleMarks", () => {
  // Tela retina: o canvas tem 2 px por px CSS, e a foto sai na escala dele.
  it("leva o ponto da tela para a escala da foto", () => {
    const project = () => ({ x: 100, y: 50 });

    expect(bubbleMarks([PE], project, 2)).toEqual([
      { x: 200, y: 100, text: "4", size: 26 },
    ]);
  });
});

/**
 * Só o que `bubbleLayer` usa do MapLibre. Como o MapLibre 4.7, depois do
 * `remove()` o estilo some e `getLayer`/`getSource` lançam.
 */
class MaplibreBubblesFake {
  private style: Map<string, unknown> | null = new Map();
  private readonly removeListeners: (() => void)[] = [];

  readonly once = (type: string, callback: () => void) => {
    if (type === "remove") this.removeListeners.push(callback);
  };
  readonly getLayer = (id: string) => this.live().get(`layer:${id}`);
  readonly getSource = (id: string) => this.live().get(`source:${id}`);
  readonly addSource = (id: string) => this.live().set(`source:${id}`, {});
  readonly addLayer = ({ id }: { id: string }) =>
    this.live().set(`layer:${id}`, {});
  readonly removeLayer = (id: string) => this.live().delete(`layer:${id}`);
  readonly removeSource = (id: string) => this.live().delete(`source:${id}`);
  readonly project = () => ({ x: 0, y: 0 });
  readonly getCanvas = () => ({ width: 100 });
  readonly getContainer = () => ({ clientWidth: 100 });

  remove(): void {
    this.style = null;
    this.removeListeners.forEach((callback) => callback());
  }

  private live(): Map<string, unknown> {
    if (!this.style)
      throw new TypeError(
        "Cannot read properties of null (reading 'getLayer')",
      );

    return this.style;
  }
}

class MarkerFake {
  readonly remove = vi.fn();
  setLngLat = () => this;
  addTo = () => this;
}

describe("bubbleLayer", () => {
  const maplibre = {
    Marker: MarkerFake,
  } as unknown as typeof import("maplibre-gl");

  // Regressão: fechar o "Selecionados" em tela cheia derrubava a página.
  it("não mexe no mapa depois de removido (limpeza do React após o remove)", () => {
    const map = new MaplibreBubblesFake();
    const layer = bubbleLayer(maplibre, map as unknown as MaplibreMap);

    layer.set({ bubbles: [PE], color: "#993F35" });
    map.remove();

    expect(() => layer.set(null)).not.toThrow();
    expect(layer.marks()).toEqual([]);
  });
});
