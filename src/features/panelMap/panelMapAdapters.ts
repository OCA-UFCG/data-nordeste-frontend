import type { MapRecorte } from "@/features/panelMap/mapRecorte";
import type { IdhFilters } from "@/features/panels/idh/idhPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

/** Seleção do mapa a partir dos filtros territoriais. Ex.: sem `uf`/`mun` → recorte vazio. */
export function territorialToRecorte(filters: TerritorialFilters): MapRecorte {
  return { uf: [...(filters.uf ?? [])], mun: [...(filters.mun ?? [])] };
}

/**
 * Aplica o recorte aos filtros, mantendo `ano`/`area`.
 *
 * IMPORTANT: `uf` e `mun` vão sempre, vazios quando o recorte não os tem.
 * Painéis que fazem `{ ...selection, ...next }` (Comex, Balança, CAGED,
 * Conservação) mantinham a UF antiga quando a chave sumia: clicar no mar ou
 * afastar o zoom não voltava para a área (item 6 da Importação no Doc de
 * revisão dos painéis). Lista vazia e chave ausente valem o mesmo na URL.
 */
export function recorteToTerritorial(
  filters: TerritorialFilters,
  recorte: MapRecorte,
): TerritorialFilters {
  return {
    ano: filters.ano,
    area: filters.area,
    uf: recorte.uf,
    mun: recorte.mun,
  };
}

/** O IDH tem um estado só e nenhum município. Ex.: `{ uf: "PE" }` → `{ uf: ["PE"], mun: [] }`. */
export function idhToRecorte(filters: IdhFilters): MapRecorte {
  return { uf: filters.uf ? [filters.uf] : [], mun: [] };
}

/** Aplica o recorte ao IDH usando só `uf[0]`; sem estado, `uf` sai do objeto. */
export function recorteToIdh(
  filters: IdhFilters,
  recorte: MapRecorte,
): IdhFilters {
  const [uf] = recorte.uf;

  return {
    ano: filters.ano,
    visao: filters.visao,
    ...(uf ? { uf } : {}),
  };
}
