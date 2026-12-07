import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import type { FneFilters } from "@/features/panels/fne/fneFilters";
import type { TerritorialArea } from "@/features/panels/territorialFilters";

/**
 * Área de interesse do mapa para o recorte do FNE. Semiárido e Caatinga têm
 * forma própria na malha, então o mapa os isola e enquadra (o resto fica
 * cinza); os outros recortes (Fora do Semiárido, Cerrado...) ficam na área da
 * Sudene, e os municípios de fora saem sem número ("sem dado", cinza).
 * IMPORTANT: só vale porque as marcações da malha batem com as do banco: em
 * 07/12/2026, `semi_21` × `semiarido`, `bioma = 'Caatinga'` × `caatinga` e a
 * área da Sudene tinham zero diferenças nos 2.074 municípios (gamma).
 *
 * @example fneMapArea({ ano: 2025, visao: "valor", semiarido: "sim", muns: [] }) // "semiarido"
 */
export const fneMapArea = (filters: FneFilters): TerritorialArea => {
  if (filters.semiarido === "sim") return "semiarido";
  if (filters.bioma === "Caatinga" && !filters.semiarido) return "caatinga";

  return "sudene";
};

/** Seleção do mapa a partir do Estado e do Município do FNE. */
export const fneToRecorte = (filters: FneFilters): MapRecorte => ({
  uf: filters.uf ? [filters.uf] : [],
  mun: [...filters.muns],
});

/**
 * Aplica o recorte do mapa ao FNE, que tem um Estado e um Município só: o
 * clique do mapa desce área → estado → município e emite um de cada.
 *
 * @example recorteToFne(filters, { uf: ["PE"], mun: ["2611606"] }) // { ...filters, uf: "PE", muns: ["2611606"] }
 */
export const recorteToFne = (
  filters: FneFilters,
  recorte: MapRecorte,
): FneFilters => {
  const [uf] = recorte.uf;

  return {
    ano: filters.ano,
    visao: filters.visao,
    ...(filters.semiarido ? { semiarido: filters.semiarido } : {}),
    ...(filters.bioma ? { bioma: filters.bioma } : {}),
    ...(uf ? { uf } : {}),
    muns: recorte.mun.slice(0, 1),
  };
};
