"use client";

import {
  FneBarsCard,
  FneColumnsCard,
  FnePorteCard,
} from "@/components/FneDashboard/FneChartCards";
import { FneMapaCard } from "@/components/FneDashboard/FneMapaCard";
import {
  FneRankingCard,
  FneTotalCard,
} from "@/components/FneDashboard/FneRankingCard";
import type { FneDashboardModel } from "@/components/FneDashboard/useFneDashboard";
import { PROTO_GAP } from "@/components/ProtoPanel/protoStyles";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";

// Duas colunas que viram uma abaixo de 1000 px, como no Rua.
const PAIR_GRID = `grid grid-cols-2 items-stretch max-[1000px]:grid-cols-1 ${PROTO_GAP}`;

// Total e Top 20 empilhados ao lado do mapa. INTENTIONAL: `h-0 min-h-full`
// deixa o mapa ditar a altura da linha; o Top 20 ocupa a sobra e rola.
const STACK = `flex min-w-0 flex-col min-[1001px]:h-0 min-[1001px]:min-h-full [&>article:last-child]:min-h-0 [&>article:last-child]:flex-1 ${PROTO_GAP}`;

/**
 * Os dez cards do Figma do FNE na aba aberta: Total e Top 20 ao lado do
 * mapa; setor e porte; estados na largura toda; as quatro barras, duas a
 * duas. No celular, uma coluna na mesma ordem.
 *
 * @example <FneGrids data={panel} dashboard={dashboard} />
 */
export const FneGrids = ({
  data,
  dashboard,
}: {
  data: FnePanelData;
  dashboard: FneDashboardModel;
}) => {
  const { states, tab: visao, retry: onRetry } = dashboard;
  const card = { data, visao, onRetry };

  return (
    <div className={`flex flex-col ${PROTO_GAP}`}>
      <div className={PAIR_GRID}>
        <div className={STACK}>
          <FneTotalCard {...card} state={states.total} />
          <FneRankingCard {...card} state={states.ranking} />
        </div>
        <FneMapaCard
          mapa={data.mapa}
          visao={visao}
          selection={dashboard.selection}
          onFiltersChange={dashboard.changeFilters}
          state={states.mapa}
          onRetry={onRetry}
        />
      </div>
      <div className={PAIR_GRID}>
        <FneColumnsCard {...card} chart="setores" state={states.setores} />
        <FnePorteCard {...card} state={states.portes} />
      </div>
      <FneColumnsCard {...card} chart="estados" state={states.estados} />
      <div className={PAIR_GRID}>
        <FneBarsCard {...card} chart="semiarido" state={states.semiarido} />
        <FneBarsCard
          {...card}
          chart="portesPopulacionais"
          state={states.portesPopulacionais}
        />
      </div>
      <div className={PAIR_GRID}>
        <FneBarsCard {...card} chart="tipologias" state={states.tipologias} />
        <FneBarsCard {...card} chart="rides" state={states.rides} />
      </div>
    </div>
  );
};
