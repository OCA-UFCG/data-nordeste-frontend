"use client";

import Link from "next/link";
import { useId, useMemo } from "react";
import { CagedFilterBar } from "@/components/CagedDashboard/CagedFilterBar";
import {
  CAGED_MACROTHEME,
  CAGED_SOURCE,
} from "@/components/CagedDashboard/cagedTexts";
import { CAGED_ICON } from "@/components/CagedDashboard/cagedTheme";
import {
  CagedDemografiaView,
  CagedGeralView,
  CagedSetorView,
} from "@/components/CagedDashboard/CagedViews";
import {
  type CagedDashboardModel,
  useCagedDashboard,
} from "@/components/CagedDashboard/useCagedDashboard";
import {
  PROTO_CARD_CLASS,
  ProtoCardNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { cagedNumeros } from "@/features/panels/caged/cagedIndicadores";
import {
  CAGED_VISOES,
  defaultCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import {
  describeMesAno,
  MESES,
  periodosYearRange,
} from "@/features/panels/periodoMensal";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;

// INTENTIONAL: como nas Unidades de Conservação (02/12/2026), o "Veja
// análise" fica em preparação até o time de dados escrever o texto.
const ANALISE_EM_PREPARACAO =
  "A análise deste painel ainda está em preparação.";

type CagedViewProps = { data: CagedPanelData; dashboard: CagedDashboardModel };

// Chip do Mês no "Compartilhar" e no cartaz, depois dos de lugar.
const useExtraChips = (data: CagedPanelData) =>
  useMemo(() => [`Mês: ${MESES[data.filters.mes - 1]}`], [data.filters.mes]);

const useCardMenu = (
  data: CagedPanelData,
  dashboard: CagedDashboardModel,
  catalogHref: string | null,
  { macroTheme = CAGED_MACROTHEME, updatedAt }: PosterPanelInfo,
) =>
  useProtoCardMenuValue(data, dashboard.pathname, catalogHref, {
    range: periodosYearRange(data.periodos),
    icon: CAGED_ICON,
    tone: "pib",
    imageSource: CAGED_SOURCE,
    macroTheme,
    updatedAt,
    search: dashboard.share,
    extraChips: useExtraChips(data),
  });

// Recorte sem movimentação no mês (um município pequeno num mês parado): o
// aviso com o atalho para o padrão, no lugar dos cards zerados.
const EmptyNotice = ({ data, dashboard }: CagedViewProps) => {
  const padrao = defaultCagedFilters(data.periodos);

  return (
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: `Ver Nordeste · ${describeMesAno(padrao.mes, padrao.ano)}`,
          onClick: dashboard.reset,
        }}
      >
        <b>ATENÇÃO:</b> não há movimentação registrada para{" "}
        <b>
          {describeTerritorialPlace(data)} ·{" "}
          {describeMesAno(data.filters.mes, data.filters.ano)}
        </b>
        .
      </ProtoCardNotice>
    </article>
  );
};

const useTabIds = () => {
  const prefix = useId();

  return { bar: `${prefix}-tab`, panel: `${prefix}-panel` };
};

type TabIds = ReturnType<typeof useTabIds>;

// A aba aberta, com o estado e as ações de que os cards dela precisam.
const AbaAberta = ({ data, dashboard }: CagedViewProps) => {
  const comum = { data, states: dashboard.states, onRetry: dashboard.retry };
  if (dashboard.tab === "setor") return <CagedSetorView {...comum} />;
  if (dashboard.tab === "demografia") {
    return (
      <CagedDemografiaView
        {...comum}
        selection={dashboard.selection}
        onFiltersChange={dashboard.changeTerritorial}
      />
    );
  }

  return <CagedGeralView {...comum} />;
};

// Recorte sem movimentação: o mesmo aviso em qualquer aba.
const TabPanel = ({
  ids,
  empty,
  ...props
}: CagedViewProps & { ids: TabIds; empty: boolean }) => (
  <div
    id={ids.panel}
    role="tabpanel"
    aria-labelledby={`${ids.bar}-${props.dashboard.tab}`}
  >
    {empty ? <EmptyNotice {...props} /> : <AbaAberta {...props} />}
  </div>
);

/**
 * Painel do CAGED no formato dos painéis nativos: abas Visão Geral, Setor e
 * Demografia acima da barra de filtros (com Mês), o "Veja análise", a aba
 * aberta e o botão do catálogo. `failed`: a consulta falhou e os cards
 * mostram "Tentar de novo"; `loading`: o `loading.tsx` da rota.
 *
 * @example <CagedDashboard data={panel} catalogHref="/catalog?category=economia" macroTheme="Economia e Renda" updatedAt="12/2026" />
 */
export const CagedDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  ...poster
}: PosterPanelInfo & {
  data: CagedPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const ids = useTabIds();
  const sticky = useProtoSticky();
  const dashboard = useCagedDashboard(data, failed, loading);
  const cardMenu = useCardMenu(data, dashboard, catalogHref, poster);
  const empty =
    !failed && !loading && !cagedNumeros(data.geral, data.filters.mes);
  const view = { data, dashboard };

  return (
    <ProtoToneContext.Provider value="pib">
      <ProtoViewBar
        tone="pib"
        visoes={CAGED_VISOES}
        idPrefix={ids.bar}
        panelId={ids.panel}
        active={dashboard.tab}
        onSelect={dashboard.selectTab}
      />
      <CagedFilterBar
        {...view}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div style={protoToneStyle("pib")} className={LAYOUT_CLASS}>
        <div className="mb-6 max-[700px]:mb-4">
          <ProtoVejaMais
            analysis={null}
            state={dashboard.states.geralNumeros}
            emptyText={ANALISE_EM_PREPARACAO}
          />
        </div>
        <ProtoCardMenuContext.Provider value={cardMenu}>
          <TabPanel {...view} ids={ids} empty={empty} />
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
