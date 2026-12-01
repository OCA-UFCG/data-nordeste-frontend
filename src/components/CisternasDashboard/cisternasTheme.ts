import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";
import type { ProtoTone } from "@/components/ProtoPanel/protoStyles";
import type { CisternasUsos } from "@/features/panels/cisternas/cisternasPanel";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const CISTERNAS_TITLE = "Cisternas";
export const CISTERNAS_ICON: ProtoIconName = "water";
export const CISTERNAS_TONE: ProtoTone = "hidrica";

// Selo da capa quando o Contentful não responde ("Painel de Segurança Hídrica").
export const CISTERNAS_MACROTHEME = "Segurança Hídrica";

export const CISTERNAS_SOURCE =
  "Fonte dos dados: Secretaria Nacional de Segurança Alimentar e Nutricional (SESAN).";

// Cor da coluna da evolução. Literal: o SVG baixado como imagem não enxerga as
// variáveis CSS do painel.
export const CISTERNAS_EVOLUCAO_COLOR = "#1995C1";

export type CisternasUsoSerie = {
  key: keyof CisternasUsos;
  color: string;
  textColor: string;
};

// Ordem única da rosca e das barras por município; os rótulos ficam em
// cisternasTexts. Cores literais pelo mesmo
// motivo da evolução: o SVG baixado não enxerga variáveis CSS.
export const CISTERNAS_USO_SERIES: readonly CisternasUsoSerie[] = [
  {
    key: "abastecimento",
    color: "#35B2DB",
    textColor: "#1B1A1C",
  },
  {
    key: "producao",
    color: "#1A6184",
    textColor: "#FFFFFF",
  },
  {
    key: "escolares",
    color: "#F99C07",
    textColor: "#1B1A1C",
  },
];
