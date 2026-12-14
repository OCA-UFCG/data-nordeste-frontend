import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
export const MORTALIDADE_TITLE = "Mortalidade infantil";
export const MORTALIDADE_ICON: ProtoIconName = "health";

// Linha "Fonte dos dados" do rodapé, da aba "Fontes dos painéis" (revisão de
// conteúdo, Jéssica, 11/12/2026), como no painel de estabelecimentos de saúde.
export const MORTALIDADE_SOURCE =
  "Fonte dos dados: Departamento de Informática do SUS (DATASUS).";

// Selo da capa quando o Contentful não responde ("Painel de Saúde").
export const MORTALIDADE_MACROTHEME = "Saúde";

// Cores dos gráficos no Figma. Literais: o SVG baixado como imagem não
// enxerga as variáveis CSS do painel.
export const MORTALIDADE_COLORS = {
  serie: "#9E161F",
  estados: "#FD6C76",
  ranking: "#F53E4A",
} as const;
