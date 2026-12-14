"use client";

import { MORTALIDADE_CARD_INFO } from "@/components/MortalidadeDashboard/mortalidadeInfo";
import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import { MORTALIDADE_ESTADOS_LOOK } from "@/components/MortalidadeDashboard/mortalidadeChartLooks";
import {
  MORTALIDADE_CARD_TITLES,
  MORTALIDADE_VALUE_LABELS,
} from "@/components/MortalidadeDashboard/mortalidadeTexts";
import { MORTALIDADE_COLORS } from "@/components/MortalidadeDashboard/mortalidadeTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";
import { formatContagemCompacta } from "@/features/panels/mortalidade/mortalidadeFormat";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = MORTALIDADE_CARD_TITLES.estados;

const SERIES = [
  {
    key: "obitos",
    label: MORTALIDADE_VALUE_LABELS.obitos,
    color: MORTALIDADE_COLORS.estados,
  },
];

// Miolo do Figma: a coluna mais alta (208 px) com rótulos acima e abaixo.
const CHART_HEIGHT = 258;

/**
 * Card "Óbitos infantis por estado": uma coluna por UF, do maior para o
 * menor. Os rótulos usam a escala do maior estado ("0,4 mil"), como no Figma.
 *
 * @example <MortalidadeEstadosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const MortalidadeEstadosCard = ({
  data,
  place,
  ...status
}: MortalidadeCardProps) => {
  const chart = useSvgChart();
  const maior = data.estados[0]?.obitos ?? 0;

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={MORTALIDADE_CARD_INFO.estados} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.estados.map((item) => ({
          label: item.uf,
          values: [item.obitos],
        }))}
        series={SERIES}
        valueLabel={MORTALIDADE_VALUE_LABELS.obitos}
        formatValue={formatPessoas}
        formatLabel={(value) => formatContagemCompacta(value, maior)}
        formatTick={formatNumberAxis}
        showValues
        showGrid={false}
        look={MORTALIDADE_ESTADOS_LOOK}
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
