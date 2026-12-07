"use client";

import Link from "next/link";
import { useId, useMemo } from "react";
import { ExportacaoFilterBar } from "@/components/ExportacaoDashboard/ExportacaoFilterBar";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import {
  IMPORTACAO_MACROTHEME,
  IMPORTACAO_SOURCE,
  IMPORTACAO_TITLE,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import {
  ImportacaoGeralView,
  ImportacaoProdutoView,
  type ImportacaoViewProps,
} from "@/components/ImportacaoDashboard/ImportacaoViews";
import {
  type ImportacaoDashboardModel,
  useImportacaoDashboard,
} from "@/components/ImportacaoDashboard/useImportacaoDashboard";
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
import { defaultExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import { buildImportacaoAnalise } from "@/features/panels/importacao/importacaoAnalise";
import { IMPORTACAO_VISOES } from "@/features/panels/importacao/importacaoFilters";
import type { ImportacaoPanelData } from "@/features/panels/importacao/importacaoPanel";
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
  geral: ImportacaoGeralView,
  produto: ImportacaoProdutoView,
} as const;

// Chips do Mês e da Seção no "Compartilhar" e no cartaz, depois dos de lugar.
const useExtraChips = (data: ImportacaoPanelData) =>
  useMemo(() => {
    const { mes, secao } = data.filters;
    const nome = data.secoes.find((item) => item.codigo === secao)?.nome;

    return [`Mês: ${MESES[mes - 1]}`, `Seção: ${nome ?? "Todas"}`];
  }, [data.filters, data.secoes]);

const useCardMenu = (
  data: ImportacaoPanelData,
  dashboard: ImportacaoDashboardModel,
  catalogHref: string | null,
  { macroTheme = IMPORTACAO_MACROTHEME, updatedAt }: PosterPanelInfo,
) =>
  useProtoCardMenuValue(data, dashboard.pathname, catalogHref, {
    range: periodosYearRange(data.periodos),
    icon: EXPORTACAO_ICON,
    tone: "pib",
    imageSource: IMPORTACAO_SOURCE,
    macroTheme,
    updatedAt,
    search: dashboard.share,
    extraChips: useExtraChips(data),
  });

// Sem importação no recorte (um município pequeno num mês parado): o aviso
// com o atalho para o padrão, no lugar das abas vazias.
const EmptyNotice = ({ data, dashboard }: ImportacaoViewProps) => {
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
        <b>ATENÇÃO:</b> não há importação registrada para{" "}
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

const TabPanel = ({
  ids,
  empty,
  ...props
}: ImportacaoViewProps & { ids: TabIds; empty: boolean }) => {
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

// Sem importação, o botão fica e diz que não há texto (padrão dos painéis).
const Analise = ({
  data,
  dashboard,
  empty,
}: ImportacaoViewProps & { empty: boolean }) => (
  <div className="mb-6 max-[700px]:mb-4">
    <ProtoVejaMais
      analysis={
        empty
          ? null
          : buildImportacaoAnalise({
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
 * Painel de importação no formato dos painéis nativos: abas Geral e Por
 * produto acima da barra de filtros (com Mês e, na Por produto, Seção), o
 * "Veja análise", a grade do protótipo da aba aberta e o botão do catálogo.
 * `failed`: a consulta falhou e os cards mostram "Tentar de novo";
 * `loading`: o `loading.tsx` da rota, com os cards em esqueleto.
 *
 * @example <ImportacaoDashboard data={panel} catalogHref="/catalog?category=economia" macroTheme="Economia e Renda" updatedAt="12/2026" />
 */
export const ImportacaoDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  ...poster
}: PosterPanelInfo & {
  data: ImportacaoPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const ids = useTabIds();
  const sticky = useProtoSticky();
  const dashboard = useImportacaoDashboard(data, failed, loading);
  const cardMenu = useCardMenu(data, dashboard, catalogHref, poster);
  const empty = !failed && !loading && data.geral.totais.fob === 0;
  const view = { data, dashboard };

  return (
    <ProtoToneContext.Provider value="pib">
      <ProtoViewBar
        tone="pib"
        visoes={IMPORTACAO_VISOES}
        idPrefix={ids.bar}
        panelId={ids.panel}
        active={dashboard.tab}
        onSelect={dashboard.selectTab}
      />
      <ExportacaoFilterBar
        {...view}
        title={IMPORTACAO_TITLE}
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
