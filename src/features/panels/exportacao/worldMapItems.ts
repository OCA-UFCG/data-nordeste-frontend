import type { QgisClass } from "@/features/panelMap/geodataTypes";
import { classForValue } from "@/features/panelMap/qgisPaint";
import type { ExportacaoPais } from "@/features/panels/exportacao/exportacaoPanel";

// Malha mundial (Natural Earth 50m, via world-atlas), `properties.name` = ISO
// numérico com três dígitos ("076"). Sem a Antártida. Gerada por
// scripts/build_world_mesh.py. PERF: a 110m (48 KB gzip) ficava serrilhada no
// zoom 8× (fronteiras em poucas retas longas); a 50m pesa ~390 KB gzip, baixados
// quando o card monta. Ela também dá forma a microestados (Singapura, Malta,
// Bahrein…), que na 110m apareciam só no ranking de destinos.
// IMPORTANT: os polígonos que cruzam o antimeridiano (Rússia, Fiji) passam de
// 180° no arquivo. O globo (d3-geo) desenha na esfera e aceita os dois jeitos,
// mas o mapa plano lon/lat do ECharts risca o mundo de lado a lado sem esse
// ajuste. O script o faz; não edite a malha à mão.
export const WORLD_MESH_URL = "/maps/mundo-50m.json";

// Cinza dos países sem exportação no recorte (o "Mapa-múndi" do Figma).
export const WORLD_NO_DATA_COLOR = "#d9d9d9";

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

export type WorldMapPaint = {
  colorOf: (iso: string) => string;
  itemOf: (iso: string) => WorldMapItem | undefined;
};

/**
 * Cor e item de cada país pelo código ISO; país fora dos itens fica cinza.
 *
 * @example worldMapPaint(items, EXPORTACAO_MAP_CLASSES).colorOf("156") // "#421608"
 */
export const worldMapPaint = (
  items: readonly WorldMapItem[],
  classes: readonly QgisClass[],
): WorldMapPaint => {
  const porIso = new Map(items.map((item) => [item.iso, item]));
  const colors = new Map(
    items.map((item) => [
      item.iso,
      classForValue([...classes], item.fob)?.color ?? WORLD_NO_DATA_COLOR,
    ]),
  );

  return {
    colorOf: (iso) => colors.get(iso) ?? WORLD_NO_DATA_COLOR,
    itemOf: (iso) => porIso.get(iso),
  };
};

export type WorldTooltip = { title: string; value: string };

/**
 * Texto do tooltip do país, ou null no país sem exportação: a malha só tem o
 * código ISO, não o nome para mostrar.
 *
 * @example worldMapTooltip(item, formatDolares, "Valor FOB") // { title: "China", value: "Valor FOB: $900,00 Mi" }
 */
export const worldMapTooltip = (
  item: WorldMapItem | undefined,
  formatValue: (value: number) => string,
  valueLabel: string,
): WorldTooltip | null =>
  item
    ? {
        title: item.nomes.join(" / "),
        value: `${valueLabel}: ${formatValue(item.fob)}`,
      }
    : null;
