import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { classForValue } from "@/features/panelMap/qgisPaint";
import {
  baseOption,
  TEXT_COLOR,
  TOOLTIP_BASE,
  tooltipHtml,
} from "@/features/panels/chartBase";
import {
  WORLD_NO_DATA_COLOR,
  type WorldMapItem,
} from "@/features/panels/exportacao/worldMapItems";
import type { ChartOption } from "@/lib/echarts";

// O "Mapa" do card de destino das exportações: plano lon/lat no ECharts. A
// equipe comparou com um Equal Earth no d3-geo (06/12/2026) e ficou com este,
// ao lado do "Globo" (worldProjection.ts). O plano lon/lat liga os pontos em
// linha reta: a malha não pode ter anel que salte o antimeridiano (ver
// WORLD_MESH_URL).

export type WorldMapConfig = {
  mapName: string;
  items: readonly WorldMapItem[];
  classes: readonly QgisClass[];
  formatValue: (value: number) => string;
  valueLabel: string;

  // Com mouse, arrasta e aproxima; no toque, só aproxima (o dedo rola a página).
  canPan: boolean;
};

// IMPORTANT: o ECharts completa a série com os países da malha que não estão
// em `data`, cada um só com `{ name }` (o código ISO). `nomes` e `value` só
// existem nos países com exportação; o hover num país cinza chega sem eles.
type WorldMapDatum = { name: string; value?: number; nomes?: string[] };

const areaColor = (classes: readonly QgisClass[], value: number) =>
  classForValue([...classes], value)?.color ?? WORLD_NO_DATA_COLOR;

// País sem exportação no recorte: sem tooltip (a malha só tem o código ISO,
// não o nome para mostrar).
const worldTooltip =
  (config: WorldMapConfig) =>
  ({ data }: { data?: WorldMapDatum }) =>
    data?.nomes && data.value !== undefined
      ? tooltipHtml(
          data.nomes.join(" / "),
          `${config.valueLabel}: ${config.formatValue(data.value)}`,
        )
      : "";

/**
 * Opção do ECharts do mapa-múndi: cada país na cor da classe do seu valor,
 * o resto em cinza, tooltip com o nome da SECEX e o valor.
 *
 * @example buildWorldMapOption({ mapName: "mundo", items, classes, formatValue: formatDolares, valueLabel: "Valor FOB", canPan: true })
 */
export const buildWorldMapOption = (config: WorldMapConfig): ChartOption => ({
  ...baseOption(),
  tooltip: {
    ...TOOLTIP_BASE,
    trigger: "item",
    formatter: worldTooltip(config),
  },
  series: [
    {
      type: "map",
      map: config.mapName,
      roam: config.canPan ? true : "scale",
      scaleLimit: { min: 1, max: 8 },
      selectedMode: false,
      left: 0,
      right: 0,
      top: 0,
      bottom: 0,
      itemStyle: {
        areaColor: WORLD_NO_DATA_COLOR,
        borderColor: "#ffffff",
        borderWidth: 0.4,
      },
      emphasis: {
        label: { show: false },
        itemStyle: {
          areaColor: WORLD_NO_DATA_COLOR,
          borderColor: TEXT_COLOR,
          borderWidth: 1,
        },
      },
      data: config.items.map((item) => {
        const color = areaColor(config.classes, item.fob);

        return {
          name: item.iso,
          value: item.fob,
          nomes: item.nomes,
          itemStyle: { areaColor: color },
          emphasis: { itemStyle: { areaColor: color } },
        };
      }),
    },
  ],
});
