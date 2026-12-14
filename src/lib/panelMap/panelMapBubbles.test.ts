import { describe, expect, it } from "vitest";
import type { PlacedBubble } from "@/features/panelMap/mapBubbles";
import { bubbleFeatures, bubbleMarks } from "@/lib/panelMap/panelMapBubbles";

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
