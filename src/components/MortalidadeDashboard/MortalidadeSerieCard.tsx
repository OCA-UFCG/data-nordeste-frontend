"use client";

import { MORTALIDADE_CARD_INFO } from "@/components/MortalidadeDashboard/mortalidadeInfo";
import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import { MORTALIDADE_SERIE_LOOK } from "@/components/MortalidadeDashboard/mortalidadeChartLooks";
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
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatNumber } from "@/features/panels/format";
import { formatTaxaMortalidade } from "@/features/panels/mortalidade/mortalidadeFormat";
import { describeYearSpans } from "@/features/panels/yearSpans";

const TITLE = MORTALIDADE_CARD_TITLES.serie;

const SERIES = [
  {
    key: "taxa",
    label: MORTALIDADE_VALUE_LABELS.taxa,
    color: MORTALIDADE_COLORS.serie,
  },
];

// Altura do miolo no Figma (224 px de colunas e rótulos), com as margens do SVG.
const CHART_HEIGHT = 240;

const formatTick = (value: number) => formatNumber(value);

/**
 * Card "Dinâmica temporal da taxa de mortalidade infantil": uma coluna por ano
 * do DATASUS, qualquer que seja o Ano do filtro. Ano sem nascido vivo no
 * recorte fica sem coluna.
 *
 * @example <MortalidadeSerieCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const MortalidadeSerieCard = ({
  data,
  place,
  ...status
}: MortalidadeCardProps) => {
  const chart = useSvgChart();

  // Com lacuna (2010 e 2020 a 2025), o subtítulo diz os trechos, não o
  // intervalo inteiro, como na série das cisternas.
  const anos = describeYearSpans(data.serie.map((point) => point.ano));
  const periodo = anos ? ` · ${anos}` : "";

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${place}${periodo} · ${MORTALIDADE_TAXA_UNIT}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={MORTALIDADE_CARD_INFO.serie} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map((point) => ({
          label: String(point.ano),
          values: [point.taxa],
        }))}
        series={SERIES}
        valueLabel={MORTALIDADE_VALUE_LABELS.taxa}
        formatValue={formatTaxaMortalidade}
        formatTick={formatTick}
        showValues
        look={MORTALIDADE_SERIE_LOOK}
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
