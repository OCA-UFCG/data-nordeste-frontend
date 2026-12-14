import { DEFAULT_BASEMAP } from "@/components/PanelMap/usePanelMapEngine";
import { BASEMAPS, type BasemapKind } from "@/lib/panelMapEngine";

// Aviso no lugar do mapa quando o MapLibre não carrega (ex.: sem WebGL).
export const ENGINE_UNAVAILABLE =
  "Mapa indisponível: este navegador não conseguiu desenhar o mapa.";

// Dica da tela cheia dos painéis com o mapa MapLibre: o zoom e o clique mudam
// o filtro do painel.
export const PANEL_MAP_HINT =
  "Aproxime o mapa ou clique para filtrar o painel; cada clique desce um nível (primeiro o estado, depois o município); clique de novo no município escolhido, ou fora do estado escolhido, para voltar um nível";

/**
 * Fonte da imagem baixada do mapa: a fonte do dado do painel e o crédito do
 * basemap que aparece nela (o Padrão credita o OpenStreetMap; o satélite, Esri,
 * Maxar e Earthstar). Sem
 * `basemap`, o crédito do padrão. No chapado (`flat`) não há ladrilho, então
 * não há o que creditar: a fonte sai sozinha.
 *
 * @example panelMapImageSource("Fonte: IBGE · Data Nordeste", "satelite") // "Fonte: IBGE · Data Nordeste · Basemap: Esri, Maxar, Earthstar Geographics"
 */
export const panelMapImageSource = (
  cardSource: string,
  basemap: BasemapKind = DEFAULT_BASEMAP,
  flat = false,
): string => {
  if (flat) return cardSource;

  return `${cardSource} · Basemap: ${BASEMAPS[basemap].attribution}`;
};
