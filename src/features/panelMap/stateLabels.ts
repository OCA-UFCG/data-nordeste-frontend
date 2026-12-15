import { getReadableTextColor } from "@/features/colors/contrast";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

// `light`: sigla branca com contorno escuro, sobre um estado de cor escura.
export type StateLabel = {
  uf: string;
  lng: number;
  lat: number;
  light?: boolean;
};

// WHY pontos à mão e não centroides: o centro de um estado côncavo (BA, PE,
// SE) pode cair fora dele; o ponto escolhido fica dentro de cada estado.
// Decisão de 01/12/2026, pelo Figma "Novos painéis".
const NORDESTE_LABELS: readonly StateLabel[] = [
  { uf: "MA", lng: -45.0, lat: -5.2 },
  { uf: "PI", lng: -42.6, lat: -7.6 },
  { uf: "CE", lng: -39.4, lat: -5.1 },
  { uf: "RN", lng: -36.6, lat: -5.8 },
  { uf: "PB", lng: -36.6, lat: -7.2 },
  { uf: "PE", lng: -37.6, lat: -8.4 },
  { uf: "AL", lng: -36.6, lat: -9.6 },
  { uf: "SE", lng: -37.4, lat: -10.6 },
  { uf: "BA", lng: -41.8, lat: -12.4 },
];

// WHY MG e ES fora do Nordeste: têm municípios na Semiárido e na área da
// Sudene, então o mapa de fora do Nordeste mostra a sigla deles também.
const SUDENE_EXTRA_LABELS: readonly StateLabel[] = [
  { uf: "MG", lng: -44.3, lat: -17.0 },
  { uf: "ES", lng: -40.6, lat: -19.5 },
];

/**
 * Siglas dos estados no mapa chapado: o Nordeste sempre; nas outras áreas,
 * também MG e ES. O motor só as desenha no estilo chapado.
 *
 * @example stateLabelsFor("sudene").map((label) => label.uf) // 11 siglas
 */
export function stateLabelsFor(area: TerritorialArea): StateLabel[] {
  if (area === "nordeste") return [...NORDESTE_LABELS];

  return [...NORDESTE_LABELS, ...SUDENE_EXTRA_LABELS];
}

const WHITE_TEXT = "#ffffff";

/**
 * Marca como clara a sigla dos estados cuja cor pede texto branco (contraste
 * WCAG, `getReadableTextColor`); sem cor, a sigla fica como está.
 *
 * @example withLightOnDark(stateLabelsFor("nordeste"), (uf) => (uf === "BA" ? "#512522" : null)).find((label) => label.uf === "BA")?.light // true
 */
export function withLightOnDark(
  labels: readonly StateLabel[],
  colorOf: (uf: string) => string | null,
): StateLabel[] {
  return labels.map((label) => {
    const color = colorOf(label.uf);

    return color && getReadableTextColor(color) === WHITE_TEXT
      ? { ...label, light: true }
      : label;
  });
}
