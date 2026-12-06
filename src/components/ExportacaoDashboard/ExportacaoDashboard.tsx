"use client";

import Link from "next/link";
import { useId, useMemo } from "react";
import { ExportacaoFilterBar } from "@/components/ExportacaoDashboard/ExportacaoFilterBar";
import {
  EXPORTACAO_MACROTHEME,
  EXPORTACAO_SOURCE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import {
  ExportacaoGeralView,
  ExportacaoMercadoView,
  ExportacaoProdutoView,
  type ExportacaoViewProps,
} from "@/components/ExportacaoDashboard/ExportacaoViews";
import {
  type ExportacaoDashboardModel,
  useExportacaoDashboard,
} from "@/components/ExportacaoDashboard/useExportacaoDashboard";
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
import { buildExportacaoAnalise } from "@/features/panels/exportacao/exportacaoAnalise";
import {
  defaultExportacaoFilters,
  EXPORTACAO_VISOES,
} from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import {
  describeMesAno,
  MESES,
  periodosYearRange,
} from "@/features/panels/periodoMensal";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;

const VIEWS = {
  geral: ExportacaoGeralView,
  produto: ExportacaoProdutoView,
  mercado: ExportacaoMercadoView,
} as const;

// Chips do Mês e da Seção no "Compartilhar" e no cartaz, depois dos de lugar.
const useExtraChips = (data: ExportacaoPanelData) =>
  useMemo(() => {
    const { mes, secao } = data.filters;
    const nome = data.secoes.find((item) => item.codigo === secao)?.nome;

    return [`Mês: ${MESES[mes - 1]}`, `Seção: ${nome ?? "Todas"}`];
  }, [data.filters, data.secoes]);

const useCardMenu = (
  data: ExportacaoPanelData,
  dashboard: ExportacaoDashboardModel,
  catalogHref: string | null,
  { macroTheme = EXPORTACAO_MACROTHEME, updatedAt }: PosterPanelInfo,
) =>
  useProtoCardMenuValue(data, dashboard.pathname, catalogHref, {
    range: periodosYearRange(data.periodos),
    icon: EXPORTACAO_ICON,
    tone: "pib",
    imageSource: EXPORTACAO_SOURCE,
    macroTheme,
    updatedAt,
    search: dashboard.share,
    extraChips: useExtraChips(data),
  });

// Sem exportação no recorte (um município pequeno num mês parado): o aviso
// com o atalho para o padrão, no lugar das abas vazias.
const EmptyNotice = ({ data, dashboard }: ExportacaoViewProps) => {
  const padrao = defaultExportacaoFilters(data.periodos);

  return (
    <article className={PROTO_CARD_CLASS}>
      <ProtoCardNotice
        tone="warn"
        action={{
          label: `Ver Nordeste · ${describeMesAno(padrao.mes, padrao.ano)}`,
          onClick: dashboard.reset,
        }}
      >
        <b>ATENÇÃO:</b> não há exportação registrada para{" "}
        <b>
          {describeTerritorialPlace(data)} ·{" "}
          {describeMesAno(data.filters.mes, data.filters.ano)}
        </b>
        .
      </ProtoCardNotice>
    </article>
  );
};

const TabPanel = ({
  ids,
  empty,
  ...props
}: ExportacaoViewProps & { ids: TabIds; empty: boolean }) => {
  const View = VIEWS[props.dashboard.tab];

  return (
    <div
      id={ids.panel}
      role="tabpanel"
      aria-labelledby={`${ids.bar}-${props.dashboard.tab}`}
    >
      {empty ? <EmptyNotice {...props} /> : <View {...props} />}
    </div>
  );
};

const useTabIds = () => {
  const prefix = useId();

  return { bar: `${prefix}-tab`, panel: `${prefix}-panel` };
};

type TabIds = ReturnType<typeof useTabIds>;

const Analise = ({
  data,
  dashboard,
  empty,
}: ExportacaoViewProps & { empty: boolean }) => (
  <div className="mb-6 max-[700px]:mb-4">
    <ProtoVejaMais
      analysis={
        empty
          ? null
          : buildExportacaoAnalise({
              data,
              place: describeSelectedTerritory(data),
              placeFull: describeTerritorialPlace(data),
            })
      }
      state={dashboard.states.geralNumeros}
    />
  </div>
);

/**
 * Painel de exportação no formato dos painéis nativos: abas Geral, Produto e
 * Mercado acima da barra de filtros (com Mês e, fora da Geral, Seção), o
 * "Veja análise", a grade do Figma da aba aberta e o botão do catálogo.
 * `failed`: a consulta falhou e os cards mostram "Tentar de novo";
 * `loading`: o `loading.tsx` da rota, com os cards em esqueleto.
 *
 * @example <ExportacaoDashboard data={panel} catalogHref="/catalog?category=economia" macroTheme="Economia e Renda" updatedAt="11/2026" />
 */
export const ExportacaoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  ...poster
}: PosterPanelInfo & {
  data: ExportacaoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const ids = useTabIds();
  const sticky = useProtoSticky();
  const dashboard = useExportacaoDashboard(data, failed, loading);
  const cardMenu = useCardMenu(data, dashboard, catalogHref, poster);
  const empty = !failed && !loading && data.geral.totais.fob === 0;
  const view = { data, dashboard };

  return (
    <ProtoToneContext.Provider value="pib">
      <ProtoViewBar
        tone="pib"
        visoes={EXPORTACAO_VISOES}
        idPrefix={ids.bar}
        panelId={ids.panel}
        active={dashboard.tab}
        onSelect={dashboard.selectTab}
      />
      <ExportacaoFilterBar
        {...view}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div style={protoToneStyle("pib")} className={LAYOUT_CLASS}>
        <Analise {...view} empty={empty} />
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
