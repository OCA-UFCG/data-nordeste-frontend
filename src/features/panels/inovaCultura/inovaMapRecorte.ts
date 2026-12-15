import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import type { InovaFilters } from "@/features/panels/inovaCultura/inovaCulturaFilters";

/**
 * Recorte dos mapas na aba de estados: a UF do filtro. O Inova não tem
 * município no filtro, então o recorte nunca desce além do estado.
 *
 * @example inovaToRecorte({ visao: "estados", uf: "BA", categoria: null }) // { uf: ["BA"], mun: [] }
 */
export const inovaToRecorte = (filters: InovaFilters): MapRecorte => ({
  uf: filters.uf ? [filters.uf] : [],
  mun: [],
});

/**
 * Aplica o recorte do mapa ao filtro da aba de estados: clicar numa UF a
 * escolhe; clicar fora (recorte vazio) volta a todos os estados. A
 * categoria fica como está.
 *
 * @example recorteToInova({ visao: "estados", uf: null, categoria: null }, { uf: ["PE"], mun: [] }) // { visao: "estados", uf: "PE", categoria: null }
 */
export const recorteToInova = (
  filters: InovaFilters,
  recorte: MapRecorte,
): InovaFilters => ({ ...filters, uf: recorte.uf[0] ?? null });
