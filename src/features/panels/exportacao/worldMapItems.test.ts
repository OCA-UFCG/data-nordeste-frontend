import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import {
  WORLD_MESH_URL,
  WORLD_NO_DATA_COLOR,
  worldFillColorExpression,
  worldMapItems,
  worldMapPaint,
  worldMapTooltip,
} from "@/features/panels/exportacao/worldMapItems";

describe("worldMapItems", () => {
  it("soma os nomes da SECEX que caem no mesmo código e tira os sem código", () => {
    expect(
      worldMapItems([
        { nome: "Estados Unidos", iso: "840", fob: 10 },
        { nome: "Porto Rico", iso: "840", fob: 5 },
        { nome: "Provisão de navios", iso: null, fob: 3 },
      ]),
    ).toEqual([
      { iso: "840", nomes: ["Estados Unidos", "Porto Rico"], fob: 15 },
    ]);
  });
});

describe("worldMapPaint", () => {
  const paint = worldMapPaint(
    [{ iso: "156", nomes: ["China"], fob: 2e9 }],
    EXPORTACAO_MAP_CLASSES,
  );

  it("pinta o país na cor da faixa do valor, pelo código ISO", () => {
    expect(paint.colorOf("156")).toBe("#421608");
  });

  it("deixa cinza o país sem exportação", () => {
    expect(paint.colorOf("032")).toBe(WORLD_NO_DATA_COLOR);
    expect(paint.itemOf("032")).toBeUndefined();
  });
});

describe("worldMapTooltip", () => {
  it("mostra os nomes da SECEX e o valor", () => {
    expect(
      worldMapTooltip(
        { iso: "840", nomes: ["Estados Unidos", "Porto Rico"], fob: 15e6 },
        formatDolares,
        "Valor FOB",
      ),
    ).toEqual({
      title: "Estados Unidos / Porto Rico",
      value: `Valor FOB: ${formatDolares(15e6)}`,
    });
  });

  // Regressão (02/12/2026): o hover num país cinza quebrava o tooltip.
  it("no país sem exportação, não há tooltip", () => {
    expect(worldMapTooltip(undefined, formatDolares, "Valor FOB")).toBeNull();
  });
});

type MeshRing = number[][];

type WorldMeshFile = {
  features: {
    properties: { name: string };
    geometry: { type: string; coordinates: MeshRing[][] | MeshRing[] };
  }[];
};

const readWorldMesh = () =>
  JSON.parse(readFileSync(`public${WORLD_MESH_URL}`, "utf8")) as WorldMeshFile;

const ringsOf = ({ geometry }: WorldMeshFile["features"][number]) =>
  (geometry.type === "Polygon"
    ? [geometry.coordinates]
    : geometry.coordinates
  ).flat() as MeshRing[];

const crossesAntimeridian = (ring: MeshRing) =>
  ring.some(
    ([lon], index) => index > 0 && Math.abs(lon - ring[index - 1][0]) > 180,
  );

describe("malha mundial", () => {
  // Regressão (02/12/2026): um anel de 1 ponto na Coreia do Norte ("408"),
  // sobra da conversão do topojson, derrubava o d3-geo (o ECharts o ignorava).
  it("não tem anel com menos de 4 pontos", () => {
    const curtos = readWorldMesh().features.filter((feature) =>
      ringsOf(feature).some((ring) => ring.length < 4),
    );

    expect(curtos.map((feature) => feature.properties.name)).toEqual([]);
  });

  // O mapa plano do ECharts liga os pontos em lon/lat: um salto de 179° para
  // -179° vira um risco de lado a lado. O script passa esses anéis de 180°.
  it("não tem anel que salte o antimeridiano", () => {
    const riscam = readWorldMesh().features.filter((feature) =>
      ringsOf(feature).some(crossesAntimeridian),
    );

    expect(riscam.map((feature) => feature.properties.name)).toEqual([]);
  });

  // Regressão (06/12/2026): a malha 110m ficava serrilhada no zoom e não tinha
  // microestados. Singapura ("702") só tem forma da 50m para cima.
  it("tem a escala da 50m, com forma para Singapura", () => {
    const isos = readWorldMesh().features.map(
      (feature) => feature.properties.name,
    );

    expect(isos).toContain("702");
  });
});

describe("worldFillColorExpression", () => {
  it("casa o código ISO de cada país com a cor da faixa, e o resto cinza", () => {
    const items = [
      { iso: "156", nomes: ["China"], fob: 2e9 },
      { iso: "032", nomes: ["Argentina"], fob: 5e3 },
    ];

    expect(worldFillColorExpression(items, EXPORTACAO_MAP_CLASSES)).toEqual([
      "match",
      ["get", "name"],
      "156",
      "#421608",
      "032",
      "#FFF7ED",
      WORLD_NO_DATA_COLOR,
    ]);
  });

  // O `match` do MapLibre exige ao menos um par: sem exportação, só o cinza.
  it("sem países, pinta tudo de cinza", () => {
    expect(worldFillColorExpression([], EXPORTACAO_MAP_CLASSES)).toBe(
      WORLD_NO_DATA_COLOR,
    );
  });
});
