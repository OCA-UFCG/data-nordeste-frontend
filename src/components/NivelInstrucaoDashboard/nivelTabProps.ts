import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  describeSelectedTerritory,
  type TerritorialSelection,
} from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";

/**
 * O que cada aba do painel recebe do `NivelInstrucaoDashboard`: os dados da
 * aba, se a consulta falhou, se é o `loading.tsx` e o link do catálogo.
 *
 * @example const props: NivelTabProps<NivelEtapaData> = { data, failed: false, loading: false, catalogHref: "/catalog" };
 */
export type NivelTabProps<Data> = PosterPanelInfo & {
  data: Data;
  failed: boolean;
  loading: boolean;
  catalogHref: string | null;
};

/**
 * O nome curto do recorte (no meio das frases da análise) e o completo (nos
 * subtítulos dos cards e no rodapé da análise).
 *
 * @example describeNivelPlaces(data) // { place: "Nordeste", placeFull: "Nordeste" }
 */
export const describeNivelPlaces = (data: TerritorialSelection) => ({
  place: describeSelectedTerritory(data),
  placeFull: describeTerritorialPlace(data),
});
