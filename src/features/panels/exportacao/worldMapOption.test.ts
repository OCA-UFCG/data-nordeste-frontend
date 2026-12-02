import { describe, expect, it } from "vitest";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import {
  buildWorldMapOption,
  worldMapItems,
} from "@/features/panels/exportacao/worldMapOption";

type MapSeries = {
  roam: boolean | string;
  data: { name: string; value: number; itemStyle: { areaColor: string } }[];
};

type TooltipFormatter = (params: { data?: { name: string } }) => string;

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

describe("buildWorldMapOption", () => {
  const build = (canPan: boolean) =>
    buildWorldMapOption({
      mapName: "mundo",
      items: [{ iso: "156", nomes: ["China"], fob: 2e9 }],
      classes: EXPORTACAO_MAP_CLASSES,
      formatValue: formatDolares,
      valueLabel: "Valor FOB",
      canPan,
    }).series as MapSeries[];

  it("pinta o país na cor da faixa do valor, pelo código ISO", () => {
    const [series] = build(true);

    expect(series.data[0]).toMatchObject({
      name: "156",
      value: 2e9,
      itemStyle: { areaColor: "#421608" },
    });
  });

  it("no toque só aproxima, para o dedo rolar a página", () => {
    expect(build(true)[0].roam).toBe(true);
    expect(build(false)[0].roam).toBe("scale");
  });

  // Regressão: o ECharts completa os países da malha sem dado com só
  // `{ name }`, e o hover num país cinza quebrava o tooltip.
  it("no país sem exportação, o tooltip fica vazio em vez de quebrar", () => {
    const option = buildWorldMapOption({
      mapName: "mundo",
      items: [],
      classes: EXPORTACAO_MAP_CLASSES,
      formatValue: formatDolares,
      valueLabel: "Valor FOB",
      canPan: true,
    });
    const formatter = (option.tooltip as { formatter: TooltipFormatter })
      .formatter;

    expect(formatter({ data: { name: "032" } })).toBe("");
  });
});
