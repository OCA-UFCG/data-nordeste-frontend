import { describe, expect, it } from "vitest";
import {
  dragWorldView,
  initialWorldView,
  pickWorldFeature,
  worldProjection,
  zoomWorldView,
  type WorldFeature,
  type WorldPoint,
} from "@/features/panels/exportacao/worldProjection";

// "Países" quadrados, no sentido horário que o d3 espera: China (156), EUA
// (840) e Brasil (076).
const square = (name: string, lon: number, lat: number): WorldFeature => ({
  type: "Feature",
  properties: { name },
  geometry: {
    type: "Polygon",
    coordinates: [
      [
        [lon, lat],
        [lon, lat + 10],
        [lon + 10, lat + 10],
        [lon + 10, lat],
        [lon, lat],
      ],
    ],
  },
});

const FEATURES = [
  square("156", 100, 30),
  square("840", -110, 30),
  square("076", -50, -15),
];
const SIZE = { width: 900, height: 450 };
const CHINA: WorldPoint = [105, 35];
const BRASIL: WorldPoint = [-45, -10];

const screenOf = (view = initialWorldView(), lonLat = BRASIL) =>
  worldProjection(view, SIZE)(lonLat) as WorldPoint;

describe("pickWorldFeature", () => {
  it("acha o país sob o cursor e nada no oceano ou fora do globo", () => {
    const view = initialWorldView();

    expect(
      pickWorldFeature(view, SIZE, FEATURES, screenOf(view))?.properties.name,
    ).toBe("076");
    expect(pickWorldFeature(view, SIZE, FEATURES, [450, 225])).toBeNull();
    expect(pickWorldFeature(view, SIZE, FEATURES, [5, 5])).toBeNull();
  });

  // A abertura no Atlântico deixa a China do outro lado da Terra.
  it("ignora o país do outro lado da Terra", () => {
    const view = initialWorldView();

    expect(
      pickWorldFeature(view, SIZE, FEATURES, screenOf(view, CHINA)),
    ).toBeNull();
  });
});

describe("dragWorldView", () => {
  it("o arrasto horizontal dá a volta no mundo", () => {
    const view = dragWorldView(initialWorldView(), 5000, 0, SIZE);

    expect(view.lambda).toBeGreaterThan(-180);
    expect(view.lambda).toBeLessThanOrEqual(180);
  });

  it("o arrasto vertical para no polo", () => {
    const view = dragWorldView(initialWorldView(), 0, -10_000, SIZE);

    expect(view.phi).toBe(90);
  });
});

describe("zoomWorldView", () => {
  it("fica entre 1× e 8×", () => {
    const start = initialWorldView();

    expect(zoomWorldView(start, 0.5).zoom).toBe(1);
    expect(zoomWorldView(start, 50).zoom).toBe(8);
  });

  it("aproxima pelo centro: o meio da tela não sai do lugar", () => {
    const start = initialWorldView();
    const center: WorldPoint = [-start.lambda, -start.phi];
    const [x, y] = screenOf(zoomWorldView(start, 3), center);

    expect(x).toBeCloseTo(SIZE.width / 2, 6);
    expect(y).toBeCloseTo(SIZE.height / 2, 6);
  });
});
