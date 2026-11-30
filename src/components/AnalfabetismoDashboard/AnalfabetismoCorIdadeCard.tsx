"use client";

import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
  ANALFABETISMO_VALUE_LABEL,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatTaxa } from "@/features/panels/analfabetismo/analfabetismoFormat";
import {
  ANALFABETISMO_CORES,
  ANALFABETISMO_FAIXAS,
} from "@/features/panels/analfabetismo/analfabetismoGroups";
import type { AnalfabetismoPanelData } from "@/features/panels/analfabetismo/analfabetismoPanel";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatPercent } from "@/features/panels/format";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = ANALFABETISMO_CARD_TITLES.corIdade;

const SERIES = ANALFABETISMO_CORES.map(({ value, color }) => ({
  key: value,
  label: value,
  color,
}));

const SHORT_LABELS = new Map<string, string>(
  ANALFABETISMO_FAIXAS.map(({ value, short }) => [value, short]),
);

const corIdadeGroups = ({ corIdade }: AnalfabetismoPanelData): ColumnGroup[] =>
  corIdade.map((row) => ({
    label: row.faixa,
    shortLabel: SHORT_LABELS.get(row.faixa),
    values: row.taxas,
  }));

const formatTick = (value: number) => formatPercent(value, 0);

/**
 * Card "Taxa de analfabetismo por cor ou raça": colunas por faixa etária, uma
 * por cor ou raça, com a legenda que esconde grupos.
 *
 * @example <AnalfabetismoCorIdadeCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const AnalfabetismoCorIdadeCard = ({
  data,
  place,
  ...status
}: AnalfabetismoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${withYear(place, data.filters.ano)} · por faixa etária`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={ANALFABETISMO_CARD_INFO.corIdade}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={corIdadeGroups(data)}
        series={SERIES}
        valueLabel={ANALFABETISMO_VALUE_LABEL}
        formatValue={formatTaxa}
        formatTick={formatTick}
        height={260}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
