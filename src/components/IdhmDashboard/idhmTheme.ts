import type { ProtoIconName } from "@/components/ProtoPanel/ProtoIcon";

// Fora do módulo "use client": a página server também usa no estado de erro.
// `IDHM_TITLE` é a trilha e a marca da barra (`crumb`); o h1 é o nome longo.
export const IDHM_TITLE = "IDHM";
export const IDHM_HEADING = "Índice de Desenvolvimento Humano Municipal (IDHM)";
export const IDHM_ICON: ProtoIconName = "idh";

// INTENTIONAL: o protótipo diz só "IBGE". O IDHM é calculado pelo Atlas do
// Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP) a partir dos Censos do
// IBGE; a fonte nomeia os dois.
export const IDHM_SOURCE =
  "Fonte dos dados: Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e FJP), com base nos Censos Demográficos do Instituto Brasileiro de Geografia e Estatística (IBGE).";

// Selo da capa quando o Contentful não responde ("Painel de Desenvolvimento
// Social", o `macroTheme` da entrada `idhm`).
export const IDHM_MACROTHEME = "Desenvolvimento Social";
