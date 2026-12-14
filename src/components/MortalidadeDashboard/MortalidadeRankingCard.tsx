"use client";

import { MORTALIDADE_CARD_INFO } from "@/components/MortalidadeDashboard/mortalidadeInfo";
import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import { MORTALIDADE_RANKING_LABEL_WIDTH } from "@/components/MortalidadeDashboard/mortalidadeChartLooks";
import {
  MORTALIDADE_CARD_TITLES,
  MORTALIDADE_TAXA_UNIT,
  MORTALIDADE_VALUE_LABELS,
} from "@/components/MortalidadeDashboard/mortalidadeTexts";
import { MORTALIDADE_COLORS } from "@/components/MortalidadeDashboard/mortalidadeTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoHBarChart } from "@/components/ProtoPanel/ProtoHBarChart";
import { formatTaxaMortalidade } from "@/features/panels/mortalidade/mortalidadeFormat";
import type { MortalidadePanelData } from "@/features/panels/mortalidade/mortalidadePanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = MORTALIDADE_CARD_TITLES.ranking;

// O ranking só traz municípios com taxa (`nascidos > 0` na consulta).
const rankingRows = ({ ranking }: MortalidadePanelData) =>
  ranking.flatMap((item) =>
    item.taxa === null
      ? []
      : [
          {
            label: item.nome,
            value: item.taxa,
            color: MORTALIDADE_COLORS.ranking,
          },
        ],
  );

/**
 * Card "5 municípios com maiores taxas de mortalidade infantil": uma barra
 * por município, da maior taxa para a menor.
 *
 * @example <MortalidadeRankingCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const MortalidadeRankingCard = ({
  data,
  place,
  ...status
}: MortalidadeCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${withYear(place, data.filters.ano)} · ${MORTALIDADE_TAXA_UNIT}`}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={MORTALIDADE_CARD_INFO.ranking} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoHBarChart
        label={TITLE}
        rows={rankingRows(data)}
        labelWidth={MORTALIDADE_RANKING_LABEL_WIDTH}
        valueLabel={MORTALIDADE_VALUE_LABELS.taxa}
        formatValue={formatTaxaMortalidade}
        wrapLabels
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
