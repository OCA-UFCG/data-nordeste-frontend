import type { ChoroplethRegion } from "@/features/panels/chartOptions";
import { getBucket, type ChoroplethBucket } from "@/features/panels/choropleth";
import {
  IDH_MAP_BUCKETS,
  type IdhPanelData,
} from "@/features/panels/idh/idhPanel";

export type IdhRankedState = {
  code: string;
  label: string;
  value: number;
  color: string;
};

/**
 * Faixa de desenvolvimento humano do PNUD. O limite entra na faixa de cima
 * (0,700 já é "Alto"), como no mapa.
 *
 * @example idhClassFor(0.734).label // "Alto"
 */
export const idhClassFor = (value: number): ChoroplethBucket =>
  getBucket(IDH_MAP_BUCKETS, value);

/**
 * Estados do maior para o menor IDH, cada um na cor da sua faixa: o ranking
 * usa as mesmas cores do mapa ao lado, para os dois se lerem juntos.
 *
 * @example rankIdhStates(panel.mapa)[0] // { code: "CE", label: "Ceará", value: 0.734, color: "#00bd47" }
 */
export const rankIdhStates = (mapa: ChoroplethRegion[]): IdhRankedState[] =>
  [...mapa]
    .sort((a, b) => b.value - a.value)
    .map((region) => ({
      code: region.code,
      label: region.name,
      value: region.value,
      color: idhClassFor(region.value).color,
    }));

/**
 * Números do tooltip do mapa: o IDH de cada estado como o banco traz (três
 * casas), o mesmo do ranking ao lado. `undefined` enquanto o painel ainda tem
 * o dado de outro ano: aí o mapa usa o `v<ano>` do shapefile.
 *
 * @example idhMapTooltipValues(panel, 2024)?.get("PE") // 0.767
 */
export const idhMapTooltipValues = (
  { mapa, filters }: Pick<IdhPanelData, "mapa" | "filters">,
  ano: number,
): ReadonlyMap<string, number> | undefined => {
  // IMPORTANT: o shapefile do Drive guarda o IDH com duas casas. Em 2024, CE
  // (0,773) e PE (0,767) viram os dois 0,77 e o tooltip dava "2º de 9" aos
  // dois, enquanto o ranking põe PE em 3º (feedback dos painéis, Lucianna,
  // 14/12/2026). A posição precisa vir do mesmo número do ranking.
  if (filters.ano !== ano || mapa.length === 0) return undefined;

  return new Map(mapa.map((region) => [region.code, region.value]));
};

/**
 * Linha de apoio do card de IDH quando há um estado no filtro. Sem estado, o
 * card mostra a média do Nordeste, que não tem faixa própria no protótipo.
 *
 * @example describeIdhClass(panel) // "Ceará · faixa alto"
 */
export const describeIdhClass = ({
  filters,
  ufs,
  serie,
}: Pick<IdhPanelData, "filters" | "ufs" | "serie">): string | undefined => {
  const uf = ufs.find((item) => item.sigla === filters.uf);
  const point = serie.find((item) => item.ano === filters.ano);

  if (!uf || !point) return undefined;

  return `${uf.nome} · faixa ${idhClassFor(point.idh).label.toLowerCase()}`;
};
