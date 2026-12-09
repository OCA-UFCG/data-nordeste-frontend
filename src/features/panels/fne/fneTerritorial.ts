import type { FneFilters } from "@/features/panels/fne/fneFilters";
import {
  fneToRecorte,
  recorteToFne,
} from "@/features/panels/fne/fneMapRecorte";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

/**
 * Ano, Estado e Município do FNE no formato da barra territorial dos painéis
 * novos (`ProtoTerritorialFilters`), que trabalha com listas. O FNE não tem o
 * campo Área: o recorte é sempre a área da Sudene (que inclui MG e ES).
 *
 * @example fneToTerritorial({ ano: 2025, visao: "valor", uf: "BA", muns: [] }) // { ano: 2025, area: "sudene", uf: ["BA"], mun: [] }
 */
export const fneToTerritorial = (filters: FneFilters): TerritorialFilters => ({
  ano: filters.ano,
  area: "sudene",
  ...fneToRecorte(filters),
});

/**
 * Devolve ao FNE o que a barra territorial mudou, com um Estado e um
 * Município só (como o mapa); aba, Semiárido e Bioma ficam como estavam.
 *
 * @example territorialToFne(filters, { ano: 2023, area: "sudene", uf: ["PE"] }) // { ...filters, ano: 2023, uf: "PE", muns: [] }
 */
export const territorialToFne = (
  filters: FneFilters,
  territorial: TerritorialFilters,
): FneFilters =>
  recorteToFne(
    { ...filters, ano: territorial.ano },
    { uf: territorial.uf ?? [], mun: territorial.mun ?? [] },
  );
