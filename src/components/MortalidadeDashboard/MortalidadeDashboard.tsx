"use client";

import Link from "next/link";
import {
  MortalidadeEmptyLayout,
  MortalidadeGrids,
} from "@/components/MortalidadeDashboard/MortalidadeLayout";
import { MORTALIDADE_CARD_SOURCE } from "@/components/MortalidadeDashboard/mortalidadeTexts";
import {
  MORTALIDADE_ICON,
  MORTALIDADE_MACROTHEME,
  MORTALIDADE_TITLE,
} from "@/components/MortalidadeDashboard/mortalidadeTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import {
  resolveMortalidadeCardStates,
  type MortalidadeCardStates,
} from "@/features/panels/mortalidade/mortalidadeCardState";
import { buildMortalidadeAnalise } from "@/features/panels/mortalidade/mortalidadeAnalise";
import {
  MORTALIDADE_YEAR_RANGE,
  type MortalidadePanelData,
} from "@/features/panels/mortalidade/mortalidadePanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const YEARS = listYears(MORTALIDADE_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: MortalidadeCardStates = {
  bigNumbers: "loading",
  serie: "loading",
  map: "loading",
  estados: "loading",
  municipios: "loading",
};

/**
 * Painel de mortalidade infantil no formato do protótipo: barra de filtros,
 * grade de cards e a fonte com o catálogo. `failed`: a consulta falhou e os
 * cards mostram o erro com "Tentar de novo". Sem nascido vivo no território e
 * ano, mostra o aviso e o mapa. `loading`: a página ainda carrega
 * (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * @example <MortalidadeDashboard data={panel} catalogHref="/catalog?category=saude" macroTheme="Saúde" updatedAt="11/2026" />
 */
export const MortalidadeDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = MORTALIDADE_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: MortalidadePanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: MORTALIDADE_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveMortalidadeCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: MORTALIDADE_YEAR_RANGE,
    icon: MORTALIDADE_ICON,
    tone: "saude",
    imageSource: MORTALIDADE_CARD_SOURCE,
    macroTheme,
    updatedAt,
  });
  const layout = {
    data,
    selection: panel.selection,
    place: describeTerritorialPlace(data),
    states: panel.states,
    onRetry: panel.retry,
    onFiltersChange: panel.request,
  };
  const showEmpty = !failed && !loading && !data.resumo;
  const analysis = buildMortalidadeAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: layout.place,
  });

  return (
    <ProtoToneContext.Provider value="saude">
      <ProtoTerritorialFilters
        brand={{ icon: MORTALIDADE_ICON, title: MORTALIDADE_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          MORTALIDADE_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle("saude")}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        <ProtoVejaMais
          analysis={showEmpty ? null : analysis}
          state={panel.states.bigNumbers}
        />
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <MortalidadeEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <MortalidadeGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        <Link
          href={catalogHref ?? "/catalog"}
          className={cn(BUTTON, "mt-4 flex w-full")}
        >
          Acessar o catálogo de dados
        </Link>
      </div>
    </ProtoToneContext.Provider>
  );
};
