import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const SAUDE_TITLE = "Estabelecimentos de saúde";
export const SAUDE_ICON: ProtoIconName = "health";

export const SAUDE_SOURCE =
  "Fonte dos dados: Cadastro Nacional de Estabelecimentos de Saúde (CNES).";

// Selo da capa quando o Contentful não responde ("Painel de Saúde").
export const SAUDE_MACROTHEME = "Saúde";

// Cor das colunas e barras (`--pk` do `SA_THEME` do protótipo). Literal: o SVG
// baixado como imagem não enxerga as variáveis CSS do painel.
export const SAUDE_BAR_COLOR = "#E5333F";
