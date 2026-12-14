import type { Map as MaplibreMap, Marker } from "maplibre-gl";

import type { StateLabel } from "@/features/panelMap/stateLabels";

type MaplibreModule = typeof import("maplibre-gl");

// WHY pointer-events none: a sigla fica sobre o estado e não pode roubar o
// hover nem o clique das feições.
const LABEL_STYLE =
  "font-family: Inter, sans-serif; font-weight: 400; color: #0e2c3e; text-shadow: 0 0 2px #fff, 0 0 2px #fff; pointer-events: none";

// Sigla clara (`light`): o inverso, para estados de cor escura.
const LIGHT_LABEL_STYLE =
  "font-family: Inter, sans-serif; font-weight: 400; color: #ffffff; text-shadow: 0 0 2px #1b1a1c, 0 0 2px #1b1a1c; pointer-events: none";

// Figma: siglas de 13 px no mapa do desktop e de 9 px no do celular, onde o
// mapa encolhe e 13 px cobririam RN, PB, PE e AL.
const NARROW_MAP_WIDTH = 480;

export const stateLabelFontSize = (mapWidth: number): number =>
  mapWidth < NARROW_MAP_WIDTH ? 9 : 13;

function labelElement(label: StateLabel, fontSize: number): HTMLElement {
  const element = document.createElement("span");
  const style = label.light ? LIGHT_LABEL_STYLE : LABEL_STYLE;

  element.textContent = label.uf;
  element.style.cssText = `${style}; font-size: ${fontSize}px`;

  return element;
}

const resizeMarkerFonts = (map: MaplibreMap, markers: readonly Marker[]) => {
  const fontSize = stateLabelFontSize(map.getContainer().clientWidth);

  markers.forEach((marker) => {
    marker.getElement().style.fontSize = `${fontSize}px`;
  });
};

/**
 * Siglas como marcadores DOM do MapLibre. Cada chamada troca as anteriores;
 * `clear` tira todas. WARNING: marcadores DOM não entram na imagem do canvas
 * baixada pelo card (limitação conhecida das siglas no download).
 *
 * @example const labels = stateLabelMarkers(maplibre, map); labels.set(stateLabelsFor("nordeste")); labels.clear();
 */
export function stateLabelMarkers(maplibre: MaplibreModule, map: MaplibreMap) {
  let markers: Marker[] = [];

  const clear = () => {
    markers.forEach((marker) => marker.remove());
    markers = [];
  };

  const set = (labels: readonly StateLabel[]) => {
    clear();
    const fontSize = stateLabelFontSize(map.getContainer().clientWidth);

    markers = labels.map((label) =>
      new maplibre.Marker({ element: labelElement(label, fontSize) })
        .setLngLat([label.lng, label.lat])
        .addTo(map),
    );
  };

  // WHY um único ouvinte criado aqui: o mapa é destruído junto com ele, então
  // não há o que desinscrever no `clear`. Um mapa estreito vira 9 px ao
  // redimensionar, sem esperar a próxima troca de siglas.
  map.on("resize", () => resizeMarkerFonts(map, markers));

  return { set, clear };
}
