"use client";

import Link from "next/link";
import {
  CisternasEmptyLayout,
  CisternasGrids,
} from "@/components/CisternasDashboard/CisternasLayout";
import { CISTERNAS_CARD_SOURCE } from "@/components/CisternasDashboard/cisternasTexts";
import {
  CISTERNAS_ICON,
  CISTERNAS_MACROTHEME,
  CISTERNAS_TITLE,
  CISTERNAS_TONE,
} from "@/components/CisternasDashboard/cisternasTheme";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { useTerritorialPanel } from "@/components/ProtoPanel/useTerritorialPanel";
import { buildCisternasAnalise } from "@/features/panels/cisternas/cisternasAnalise";
import {
  resolveCisternasCardStates,
  type CisternasCardStates,
} from "@/features/panels/cisternas/cisternasCardState";
import {
  CISTERNAS_YEAR_RANGE,
  type CisternasPanelData,
} from "@/features/panels/cisternas/cisternasPanel";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import {
  describeTerritorialPlace,
  isDefaultTerritorialFilters,
} from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const YEARS = listYears(CISTERNAS_YEAR_RANGE);

// `loading.tsx`: a página ainda carrega e todos os cards mostram o esqueleto.
const LOADING_STATES: CisternasCardStates = {
  bigNumbers: "loading",
  evolucao: "loading",
  map: "loading",
  uso: "loading",
  municipios: "loading",
};

// Texto do "Veja análise": o lugar curto vai na frase, o completo no rodapé.
const buildAnalise = (data: CisternasPanelData) =>
  buildCisternasAnalise({
    data,
    place: describeSelectedTerritory(data),
    placeFull: describeTerritorialPlace(data),
  });

/**
 * Painel de cisternas no formato do protótipo: barra de filtros, grade de
 * cards, o "Veja análise" e a fonte com o catálogo. `failed`: a consulta falhou
 * e os cards mostram o erro com "Tentar de novo". Sem cisterna no território e
 * ano, mostra o aviso e o mapa. `loading`: a página ainda carrega
 * (`loading.tsx`) e todos os cards mostram o esqueleto.
 *
 * @example <CisternasDashboard data={panel} catalogHref="/catalog?category=agua" macroTheme="Segurança Hídrica" updatedAt="11/2026" />
 */
export const CisternasDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  macroTheme = CISTERNAS_MACROTHEME,
  updatedAt,
}: PosterPanelInfo & {
  data: CisternasPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const panel = useTerritorialPanel(data.filters, {
    range: CISTERNAS_YEAR_RANGE,
    failed,
    loading,
    loadingStates: LOADING_STATES,
    resolveStates: resolveCisternasCardStates,
  });
  const sticky = useProtoSticky();
  const cardMenu = useProtoCardMenuValue(data, panel.pathname, catalogHref, {
    range: CISTERNAS_YEAR_RANGE,
    icon: CISTERNAS_ICON,
    tone: CISTERNAS_TONE,
    imageSource: CISTERNAS_CARD_SOURCE,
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

  return (
    <ProtoToneContext.Provider value={CISTERNAS_TONE}>
      <ProtoTerritorialFilters
        brand={{ icon: CISTERNAS_ICON, title: CISTERNAS_TITLE }}
        brandInBar
        disabled={loading}
        data={{ ...data, filters: panel.selection }}
        years={YEARS}
        onChange={panel.request}
        onClear={panel.reset}
        isDefault={isDefaultTerritorialFilters(
          panel.selection,
          CISTERNAS_YEAR_RANGE,
        )}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div
        style={protoToneStyle(CISTERNAS_TONE)}
        className={`${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`}
      >
        {/* Mesmo espaço até os cards que no Perfil: 24 px, 16 no celular. */}
        {showEmpty ? null : (
          <div className="mb-6 max-[700px]:mb-4">
            <ProtoVejaMais
              analysis={buildAnalise(data)}
              state={panel.states.bigNumbers}
              icon={CISTERNAS_ICON}
            />
          </div>
        )}
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {showEmpty ? (
            <CisternasEmptyLayout {...layout} onReset={panel.reset} />
          ) : (
            <CisternasGrids {...layout} />
          )}
        </ProtoCardMenuContext.Provider>
        {/* Sem a linha "Fonte dos dados" acima do botão, como na Imunização
        (decisão da equipe, 30/11/2026): a fonte vai na imagem baixada. */}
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
