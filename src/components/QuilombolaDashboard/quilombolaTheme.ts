import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const QUILOMBOLA_TITLE = "População quilombola";
export const QUILOMBOLA_ICON: ProtoIconName = "users";

// Redação da aba "Fontes dos painéis" do feedback dos painéis (10/12/2026).
export const QUILOMBOLA_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE, 2022).";

// Selo da capa quando o Contentful não responde ("Painel de Demografia").
export const QUILOMBOLA_MACROTHEME = "Demografia";

// Cor das barras dos rankings (`--pk` do perfil no protótipo). Literal: o SVG
// baixado como imagem não enxerga as variáveis CSS do painel.
export const QUILOMBOLA_BAR_COLOR = "#E484AA";

// Fatias da rosca (`TERR` do protótipo) e a cor do percentual sobre cada uma.
export const QUILOMBOLA_TERRITORIO_COLORS = {
  em: { color: "#AA2C51", textColor: "#FFFFFF" },
  fora: { color: "#EFB2CC", textColor: "#1B1A1C" },
} as const;
