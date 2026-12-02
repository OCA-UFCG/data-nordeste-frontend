import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { classForValue } from "@/features/panelMap/qgisPaint";
import {
  baseOption,
  TEXT_COLOR,
  TOOLTIP_BASE,
  tooltipHtml,
} from "@/features/panels/chartBase";
import type { ExportacaoPais } from "@/features/panels/exportacao/exportacaoPanel";
import type { ChartOption } from "@/lib/echarts";

// Malha mundial (Natural Earth 110m, via world-atlas), `properties.name` = ISO
// numérico com três dígitos ("076"). Sem a Antártida. Países pequenos demais
// para essa escala (Singapura, Malta, Bahrein…) não têm forma: aparecem só no
// ranking de destinos. IMPORTANT: os polígonos da Rússia e de Fiji cruzam o
// antimeridiano; no arquivo, as longitudes negativas deles já levam +360°
// (passam de 180°). Sem isso, o desenho plano do ECharts risca o mapa de lado
// a lado. Ao regenerar a malha, refaça esse ajuste.
export const WORLD_MESH_URL = "/maps/mundo-110m.json";

// Cinza dos países sem exportação no recorte (o "Mapa-múndi" do Figma).
const NO_DATA_AREA = "#d9d9d9";

export type WorldMapItem = {
  iso: string;
  nomes: string[];
  fob: number;
};

/**
 * Um item por país da malha: a SECEX tem nomes que caem no mesmo código ISO
 * (ex.: territórios), e o mapa soma os dois. País sem código fica de fora.
 *
 * @example worldMapItems([{ nome: "China", iso: "156", fob: 10 }]) // [{ iso: "156", nomes: ["China"], fob: 10 }]
 */
export const worldMapItems = (
  paises: readonly ExportacaoPais[],
): WorldMapItem[] => {
  const porIso = new Map<string, WorldMapItem>();

  for (const { nome, iso, fob } of paises) {
    if (!iso) continue;
    const item = porIso.get(iso) ?? { iso, nomes: [], fob: 0 };

    item.nomes.push(nome);
    item.fob += fob;
    porIso.set(iso, item);
  }

  return [...porIso.values()];
};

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
  classForValue([...classes], value)?.color ?? NO_DATA_AREA;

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
        areaColor: NO_DATA_AREA,
        borderColor: "#ffffff",
        borderWidth: 0.4,
      },
      emphasis: {
        label: { show: false },
        itemStyle: {
          areaColor: NO_DATA_AREA,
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
