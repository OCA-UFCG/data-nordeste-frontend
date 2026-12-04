"use client";

import Link from "next/link";
import { useMemo } from "react";
import { BalancaFilterBar } from "@/components/BalancaDashboard/BalancaFilterBar";
import {
  BalancaEmptyLayout,
  BalancaGrids,
} from "@/components/BalancaDashboard/BalancaLayout";
import {
  BALANCA_MACROTHEME,
  BALANCA_SOURCE,
} from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_ICON } from "@/components/BalancaDashboard/balancaTheme";
import {
  type BalancaDashboardModel,
  useBalancaDashboard,
} from "@/components/BalancaDashboard/useBalancaDashboard";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import type { PosterPanelInfo } from "@/components/ProtoPanel/posterBase";
import {
  BUTTON,
  PROTO_TEXT,
  protoToneStyle,
  WRAP,
} from "@/components/ProtoPanel/protoStyles";
import { ProtoToneContext } from "@/components/ProtoPanel/protoTone";
import { useProtoCardMenuValue } from "@/components/ProtoPanel/useProtoCardMenuValue";
import { ProtoVejaMais } from "@/components/ProtoPanel/ProtoVejaMais";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import { buildBalancaAnalise } from "@/features/panels/balanca/balancaAnalise";
import {
  correnteComercial,
  type BalancaPanelData,
} from "@/features/panels/balanca/balancaPanel";
import {
  exportacaoYearRange,
  MESES,
} from "@/features/panels/exportacao/exportacaoFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";
import { describeTerritorialPlace } from "@/features/panels/territorialPlace";
import { cn } from "@/lib/utils";

const LAYOUT_CLASS = `${PROTO_TEXT} ${WRAP} pt-8 pb-10 max-[1100px]:pt-6 max-[700px]:pt-5 max-[700px]:pb-8`;

const useCardMenu = (
  data: BalancaPanelData,
  dashboard: BalancaDashboardModel,
  catalogHref: string | null,
  { macroTheme = BALANCA_MACROTHEME, updatedAt }: PosterPanelInfo,
) => {
  const { mes } = data.filters;

  // Chip do Mês no "Compartilhar" e no cartaz, depois dos de lugar.
  const extraChips = useMemo(() => [`Mês: ${MESES[mes - 1]}`], [mes]);

  return useProtoCardMenuValue(data, dashboard.pathname, catalogHref, {
    range: exportacaoYearRange(data.periodos),
    icon: BALANCA_ICON,
    tone: "pib",
    imageSource: BALANCA_SOURCE,
    macroTheme,
    updatedAt,
    search: dashboard.share,
    extraChips,
  });
};

// Texto do "Veja análise": o lugar curto vai na frase, o completo no rodapé.
// Sem comércio exterior no recorte, o botão fica e diz que não há texto.
const Analise = ({
  data,
  dashboard,
  empty,
}: {
  data: BalancaPanelData;
  dashboard: BalancaDashboardModel;
  empty: boolean;
}) => (
  <div className="mb-6 max-[700px]:mb-4">
    <ProtoVejaMais
      analysis={
        empty
          ? null
          : buildBalancaAnalise({
              data,
              place: describeSelectedTerritory(data),
              placeFull: describeTerritorialPlace(data),
            })
      }
      state={dashboard.states.numeros}
      icon={BALANCA_ICON}
    />
  </div>
);

/**
 * Painel Exportação vs. Importação no formato dos painéis nativos: barra de
 * filtros com o Mês, o "Veja análise", os números do mês (saldo e corrente comercial), o mapa
 * da corrente por município e as séries mensal e anual do saldo e da
 * corrente. `failed`: a consulta falhou e os cards mostram "Tentar de novo";
 * `loading`: o `loading.tsx` da rota, com os cards em esqueleto.
 *
 * @example <BalancaDashboard data={panel} catalogHref="/catalog?category=economia" macroTheme="Economia e Renda" updatedAt="12/2026" />
 */
export const BalancaDashboard = ({
  data,
  failed = false,
  loading = false,
  catalogHref,
  ...poster
}: PosterPanelInfo & {
  data: BalancaPanelData;
  failed?: boolean;
  loading?: boolean;
  catalogHref: string | null;
}) => {
  const sticky = useProtoSticky();
  const dashboard = useBalancaDashboard(data, failed, loading);
  const cardMenu = useCardMenu(data, dashboard, catalogHref, poster);
  const empty = !failed && !loading && correnteComercial(data.totais) === 0;
  const view = { data, dashboard };

  return (
    <ProtoToneContext.Provider value="pib">
      <BalancaFilterBar
        {...view}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
      <div style={protoToneStyle("pib")} className={LAYOUT_CLASS}>
        <Analise {...view} empty={empty} />
        <ProtoCardMenuContext.Provider value={cardMenu}>
          {empty ? (
            <BalancaEmptyLayout {...view} />
          ) : (
            <BalancaGrids {...view} />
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
