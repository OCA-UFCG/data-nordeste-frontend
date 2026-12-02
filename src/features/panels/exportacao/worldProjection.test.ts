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
// (840) e Brasil (076). Simétricos em longitude, como o mundo real: o plano
// fica centrado na caixa.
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

const screenOf = (view = initialWorldView("mapa"), lonLat = CHINA) =>
  worldProjection(view, SIZE, FEATURES)(lonLat) as WorldPoint;

describe("pickWorldFeature", () => {
  it("acha o país sob o cursor e nada no oceano", () => {
    const view = initialWorldView("mapa");

    expect(
      pickWorldFeature(view, SIZE, FEATURES, screenOf(view))?.properties.name,
    ).toBe("156");
    expect(pickWorldFeature(view, SIZE, FEATURES, [5, 5])).toBeNull();
  });

  it("no globo, ignora o país do outro lado da Terra", () => {
    const view = initialWorldView("globo");

    expect(pickWorldFeature(view, SIZE, FEATURES, screenOf(view))).toBeNull();
  });
});

describe("dragWorldView", () => {
  it("no plano, o arrasto horizontal dá a volta no mundo", () => {
    const view = dragWorldView(
      initialWorldView("mapa"),
      5000,
      0,
      SIZE,
      FEATURES,
    );

    expect(view.lambda).toBeGreaterThan(-180);
    expect(view.lambda).toBeLessThanOrEqual(180);
  });

  // Regressão do print de 02/12: puxar para cima deixava uma faixa vazia.
  it("sem zoom, o plano não sai da caixa no arrasto vertical", () => {
    const view = dragWorldView(
      initialWorldView("mapa"),
      0,
      -300,
      SIZE,
      FEATURES,
    );

    expect(view.offsetY).toBeCloseTo(0, 0);
  });

  it("com zoom, o arrasto vertical para quando os países encostam na borda", () => {
    const zoomed = { ...initialWorldView("mapa"), zoom: 3 };
    const longe = dragWorldView(zoomed, 0, 10_000, SIZE, FEATURES);
    const maisLonge = dragWorldView(longe, 0, 10_000, SIZE, FEATURES);

    expect(longe.offsetY).toBeGreaterThan(0);
    expect(maisLonge.offsetY).toBe(longe.offsetY);
  });

  it("no globo, o arrasto vertical para no polo", () => {
    const view = dragWorldView(
      initialWorldView("globo"),
      0,
      -10_000,
      SIZE,
      FEATURES,
    );

    expect(view.phi).toBe(90);
  });
});

describe("zoomWorldView", () => {
  it("fica entre 1× e 8×", () => {
    const start = initialWorldView("mapa");

    expect(zoomWorldView(start, 0.5, [450, 225], SIZE, FEATURES).zoom).toBe(1);
    expect(zoomWorldView(start, 50, [450, 225], SIZE, FEATURES).zoom).toBe(8);
  });

  // Longe da borda das terras: perto dela, a trava vertical vence (não abre
  // faixa vazia), como no teste do arrasto.
  it("no plano, mantém sob o cursor o mesmo lugar do mundo", () => {
    const start = initialWorldView("mapa");
    const point: WorldPoint = [520, 230];
    const lonLat = worldProjection(start, SIZE, FEATURES).invert!(point)!;
    const view = zoomWorldView(start, 3, point, SIZE, FEATURES);
    const [x, y] = screenOf(view, lonLat as WorldPoint);

    expect(Math.abs(x - point[0])).toBeLessThan(1);
    expect(Math.abs(y - point[1])).toBeLessThan(1);
  });
});
