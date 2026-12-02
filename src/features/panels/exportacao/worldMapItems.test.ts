import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import {
  WORLD_MESH_URL,
  WORLD_NO_DATA_COLOR,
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

// Regressão (02/12/2026): um anel de 1 ponto na Coreia do Norte ("408"), sobra
// da conversão do topojson, derrubava o d3-geo (o ECharts o ignorava).
describe("malha mundial", () => {
  it("não tem anel com menos de 4 pontos", () => {
    const mesh = JSON.parse(
      readFileSync(`public${WORLD_MESH_URL}`, "utf8"),
    ) as {
      features: {
        properties: { name: string };
        geometry: { type: string; coordinates: number[][][][] | number[][][] };
      }[];
    };
    const curtos = mesh.features.filter(({ geometry }) => {
      const polygons = (
        geometry.type === "Polygon"
          ? [geometry.coordinates]
          : geometry.coordinates
      ) as number[][][][];

      return polygons.some((rings) => rings.some((ring) => ring.length < 4));
    });

    expect(curtos.map((feature) => feature.properties.name)).toEqual([]);
  });
});
