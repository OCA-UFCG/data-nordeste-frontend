"use client";

import type { CisternasCardProps } from "@/components/CisternasDashboard/cisternasCardProps";
import {
  CISTERNAS_CARD_TITLES,
  CISTERNAS_USO_LABELS,
  CISTERNAS_VALUE_LABEL,
} from "@/components/CisternasDashboard/cisternasTexts";
import {
  CISTERNAS_USO_SERIES,
  type CisternasUsoSerie,
} from "@/components/CisternasDashboard/cisternasTheme";
import { CISTERNAS_USO_INFO } from "@/components/CisternasDashboard/CisternasUsoInfo";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoDonutChart,
  type ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutChart";
import {
  formatNumberCompact,
  formatPercent,
  formatPessoas,
} from "@/features/panels/format";
import type { CisternasPanelData } from "@/features/panels/cisternas/cisternasPanel";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = CISTERNAS_CARD_TITLES.uso;

// As fatias seguem a ordem da série e as cores do Figma; o total do centro é
// o `tot_cisternas`, então as fatias somam o número do furo.
const usoSlices = (data: CisternasPanelData): ProtoDonutSlice[] =>
  CISTERNAS_USO_SERIES.map((serie: CisternasUsoSerie) => ({
    key: serie.key,
    label: CISTERNAS_USO_LABELS[serie.key],
    value: data.resumo?.[serie.key] ?? 0,
    color: serie.color,
    textColor: serie.textColor,
  }));

const formatShare = (share: number) => formatPercent(share, 2);

/**
 * Card "Cisternas entregues por categoria de uso": rosca com a divisão entre
 * primeira água, segunda água e escolas, e o total compacto no furo.
 *
 * @example <CisternasUsoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const CisternasUsoCard = ({
  data,
  place,
  ...status
}: CisternasCardProps) => {
  const chart = useSvgChart();
  const total = data.resumo?.total ?? 0;

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={CISTERNAS_USO_INFO} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={usoSlices(data)}
        centerValue={formatNumberCompact(total, 2)}
        centerCaption="cisternas"
        valueLabel={CISTERNAS_VALUE_LABEL}
        formatValue={formatPessoas}
        formatShare={formatShare}
        legend="side"
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
