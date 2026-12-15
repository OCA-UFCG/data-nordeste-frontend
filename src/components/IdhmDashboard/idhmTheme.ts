import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
// `IDHM_TITLE` é a trilha e a marca da barra (`crumb`); o h1 é o nome longo.
export const IDHM_TITLE = "IDHM";
export const IDHM_HEADING = "Índice de Desenvolvimento Humano Municipal (IDHM)";
export const IDHM_ICON: ProtoIconName = "idh";

// Selo da capa quando o Contentful não responde ("Painel de Desenvolvimento
// Social", o `macroTheme` da entrada `idhm`).
export const IDHM_MACROTHEME = "Desenvolvimento Social";

// Linha "Fonte dos dados" acima do botão do catálogo, do feedback dos painéis
// (12/2026, aba IDHM, ajustes gerais 2 e 7).
export const IDHM_SOURCE =
  "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).";
