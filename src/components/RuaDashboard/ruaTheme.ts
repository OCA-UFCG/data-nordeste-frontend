import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
// RUA_TITLE é o nome da trilha e da barra de filtros; o h1 é o RUA_HEADING
// (`crumb` e `h1` do `ruaContent` do protótipo).
export const RUA_TITLE = "População em situação de rua";
export const RUA_HEADING = "População em situação de rua no CadÚnico";
export const RUA_ICON: ProtoIconName = "users";

// Ícone do número de Centros POP (`IC.ruhouse` do protótipo).
export const RUA_CENTRO_POP_ICON: ProtoIconName = "houseHeart";

export const RUA_SOURCE =
  "Fonte dos dados: Ministério do Desenvolvimento e Assistência Social, Família e Combate à Fome, Secretaria de Avaliação, Gestão da Informação e Cadastro Único.";

// Selo da capa quando o Contentful não responde ("Painel de Demografia").
export const RUA_MACROTHEME = "Demografia";

// Cores do protótipo (`renderRua`). Literais: o SVG baixado como imagem não
// enxerga as variáveis CSS do painel.
export const RUA_COLORS = {
  familias: "#F79339",
  pessoas: "#E482A9",
  criancas: "#F5791A",
  pcd: "#E5333F",
  idosos: "#8D2744",
  bolsaFamilia: "#D65384",
  acimaMeioSalario: "#E482A9",
  baixaRenda: "#AA2C51",
  pobreza: "#76253C",
} as const;
