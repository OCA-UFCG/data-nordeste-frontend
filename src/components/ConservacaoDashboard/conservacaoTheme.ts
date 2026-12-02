import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import type { ProtoTone } from "@/components/ProtoPanel/protoStyles";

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
