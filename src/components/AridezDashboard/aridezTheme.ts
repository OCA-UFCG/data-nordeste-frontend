// Fora do módulo "use client": a página server também usa no estado de erro.
export const ARIDEZ_TITLE = "Índice de Aridez";

// Redação da aba "Fontes dos painéis" do documento de feedback (10/12/2026),
// com o ano trocado: o documento diz Xavier et al. (2019), a fonte antiga; o
// painel lê o índice que o SEDES calcula com o BR-DWGD de Xavier et al. (2022)
// desde o PR #510 (ver ARIDEZ_SOURCE em aridezPanel.ts).
export const ARIDEZ_SOURCE_TEXT =
  "Adaptado de Xavier et al. (2022) e elaborado pelo Observatório da Caatinga e Desertificação (OCA/UFCG).";

export const ARIDEZ_SOURCE = `Fonte dos dados: ${ARIDEZ_SOURCE_TEXT}`;

// Selo da capa quando o Contentful não responde ("Painel de Meio Ambiente").
export const ARIDEZ_MACROTHEME = "Meio Ambiente";

// Cores fixas dos gráficos. Literais: o SVG baixado como imagem não
// enxerga as variáveis CSS do painel.
export const ARIDEZ_COLORS = {
  // Contorno do subúmido seco: o verde-claro some no fundo branco.
  subumidoEdge: "#758f21",
  grid: "#dcdbdc",
  axis: "#9a9698",
  muted: "#595557",
  ink: "#292829",
} as const;
