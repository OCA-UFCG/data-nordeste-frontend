import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const ANALFABETISMO_TITLE = "Analfabetismo";
export const ANALFABETISMO_ICON: ProtoIconName = "book";

export const ANALFABETISMO_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).";

// Selo da capa quando o Contentful não responde ("Painel de Educação").
export const ANALFABETISMO_MACROTHEME = "Educação";

// Cores fixas dos gráficos, do protótipo (`anSerieBody`, `anGaugeBody`).
// Literais: o SVG baixado como imagem não enxerga as variáveis CSS do painel.
export const ANALFABETISMO_COLORS = {
  serie: "#DD7402",
  meta: "#FFBE20",
} as const;
