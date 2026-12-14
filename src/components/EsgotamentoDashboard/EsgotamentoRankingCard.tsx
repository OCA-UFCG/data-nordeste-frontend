"use client";

import { useMemo } from "react";
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";
import type { EsgotamentoCardProps } from "@/components/EsgotamentoDashboard/esgotamentoCardProps";
import {
  ESGOTAMENTO_CARD_INFO,
  ESGOTAMENTO_CARD_TITLES,
  ESGOTAMENTO_SEM_BANHEIRO_LABEL,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_RANKING_COLOR } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import type { EsgotamentoPanelData } from "@/features/panels/esgotamento/esgotamentoPanel";
import { formatPercent } from "@/features/panels/format";
import type { HBarRow } from "@/features/panels/hbarChart";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = ESGOTAMENTO_CARD_TITLES.ranking;

// Nomes com a UF ("Nossa Senhora dos Remédios (PI)", 31 letras), à direita
// das barras como no Figma.
const LABEL_WIDTH = { wide: 200, narrow: 150 } as const;

// Rótulo das barras sem casa decimal ("40%"); o balão leva uma.
const formatBarValue = (value: number) => formatPercent(value, 0);

/**
 * Linhas do ranking: os municípios com maior % de domicílios sem banheiro e/ou
 * sanitário, já ordenados pela consulta.
 *
 * @example esgotamentoRankingRows(panel)[0] // { label: "Buriti (MA)", value: 39.73, color: "#9E161F" }
 */
export const esgotamentoRankingRows = ({
  ranking,
}: EsgotamentoPanelData): HBarRow[] =>
  ranking.map((item) => ({
    label: item.nome,
    value: item.semBanheiroPct,
    color: ESGOTAMENTO_RANKING_COLOR,
  }));

/**
 * Card com ranking dos municípios do recorte (Área e Estado).
 *
 * @example <EsgotamentoRankingCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const EsgotamentoRankingCard = ({
  data,
  place,
  ...status
}: EsgotamentoCardProps) => {
  const chart = useSvgChart();
  const rows = useMemo(() => esgotamentoRankingRows(data), [data]);
  const { listRef, visibleRows, onScroll } = useProgressiveRows<
    HBarRow,
    HTMLDivElement
  >(rows);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(`Municípios · ${place}`, data.filters.ano)}
      kind="rank"
      bodyClassName="min-w-0"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={ESGOTAMENTO_CARD_INFO.ranking} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <div
        ref={listRef}
        onScroll={onScroll}
        tabIndex={0}
        role="group"
        aria-label="Ranking de municípios com rolagem"
        className="max-h-[380px] overflow-y-auto pr-2 [scrollbar-width:thin]"
      >
        <ProtoHBarChart
          label={TITLE}
          rows={visibleRows}
          labelWidth={LABEL_WIDTH}
          valueLabel={ESGOTAMENTO_SEM_BANHEIRO_LABEL}
          formatValue={formatBarValue}
          svgRef={chart.ref}
        />
      </div>
    </ProtoCard>
  );
};
