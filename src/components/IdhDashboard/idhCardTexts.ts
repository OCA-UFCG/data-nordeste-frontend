// Textos dos cards do painel de IDH: o ⓘ de cada card.
// Textos que dizem respeito ao IDH ficam aqui, não nos componentes do painel.

// Textos do ⓘ de cada card, do protótipo. Diferem dele num ponto: no banco há
// série anual por estado, então a linha não é sempre a média do Nordeste.
// O ⓘ do mapa e do ranking são JSX em `idhIndicatorInfo.tsx` (revisão de
// 25/11/2026, com parágrafos e negrito).
export const IDH_CARD_INFO = {
  groups:
    "Compara os dois grupos no local e no ano escolhidos. O tamanho da barra segue a escala indicada abaixo dela.",
} as const;

// Rótulo do mapa para leitores de tela (o título do card é `MAP_TITLE`).
export const IDH_MAP_LABEL = "Mapa do IDH por estado do Nordeste";
