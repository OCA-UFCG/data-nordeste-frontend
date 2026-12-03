import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import type { ProtoTone } from "@/components/ProtoPanel/protoStyles";
import { capitalizeScale, formatNumberCompact } from "@/features/panels/format";

// Fora do módulo "use client": a página server também usa.
export const CONSERVACAO_TITLE = "Unidades de Conservação";
export const CONSERVACAO_ICON: ProtoIconName = "ecoLeaf";

// O verde do Meio Ambiente, o mesmo do painel de aridez e do Figma.
export const CONSERVACAO_TONE: ProtoTone = "aridez";

// Selo da capa quando o Contentful não responde.
export const CONSERVACAO_MACROTHEME = "Meio Ambiente";

// Ids da barra de abas e do painel da aba aberta (`aria-controls`).
export const CONSERVACAO_TAB_IDS = {
  bar: "conservacao-visao",
  panel: "conservacao-visao-painel",
} as const;

// Cores do Figma da Visão geral. Literais: o SVG baixado como imagem não
// enxerga as variáveis CSS do painel.
export const CONSERVACAO_COLORS = {
  acumulado: "#596E1D",
  maiores: "#758F21",
  grupos: "#596E1D",
  sim: "#97B42E",
  nao: "#F5791A",
  semInfo: "#7E797B",
} as const;

/**
 * Hectares compactos dos gráficos, como no Figma.
 *
 * @example formatHectares(2633545.61) // "2,63 Mi"
 */
export const formatHectares = (value: number): string =>
  capitalizeScale(formatNumberCompact(value));
