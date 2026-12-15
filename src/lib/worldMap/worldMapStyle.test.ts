import { describe, expect, it } from "vitest";
import {
  WORLD_MAP_LAYER,
  WORLD_MAP_SOURCE,
  worldMapStyle,
} from "@/lib/worldMap/worldMapStyle";

const layerIds = (basemap: "padrao" | "satelite") =>
  worldMapStyle(basemap).layers.map((layer) => layer.id);

const visibility = (basemap: "padrao" | "satelite", id: string) =>
  worldMapStyle(basemap).layers.find((layer) => layer.id === id)?.layout
    ?.visibility;

describe("worldMapStyle", () => {
  it("desenha os dois basemaps embaixo e os países por cima", () => {
    expect(layerIds("padrao")).toEqual([
      "basemap-satelite",
      "basemap-padrao",
      WORLD_MAP_LAYER.fill,
      WORLD_MAP_LAYER.outline,
      WORLD_MAP_LAYER.hover,
    ]);
  });

  it("mostra só o basemap pedido, como nos outros painéis", () => {
    expect(visibility("satelite", "basemap-satelite")).toBe("visible");
    expect(visibility("satelite", "basemap-padrao")).toBe("none");
    expect(visibility("padrao", "basemap-padrao")).toBe("visible");
  });

  // O hover usa feature-state por id: o código ISO (`name`) vira o id.
  it("usa o código ISO como id dos países", () => {
    expect(worldMapStyle("padrao").sources[WORLD_MAP_SOURCE]).toMatchObject({
      type: "geojson",
      promoteId: "name",
    });
  });
});
