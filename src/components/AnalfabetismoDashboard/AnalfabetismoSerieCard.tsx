"use client";

import type { AnalfabetismoCardProps } from "@/components/AnalfabetismoDashboard/analfabetismoCardProps";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ANALFABETISMO_COLORS } from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatPessoasCurto } from "@/features/panels/analfabetismo/analfabetismoFormat";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";

const TITLE = ANALFABETISMO_CARD_TITLES.serie;

const SERIES = [
  {
    key: "naoAlfabetizadas",
    label: "Não alfabetizados",
    color: ANALFABETISMO_COLORS.serie,
  },
];

/**
 * Card da série dos censos: uma coluna por censo com o número de pessoas não
 * alfabetizadas, qualquer que seja o Ano do filtro.
 *
 * @example <AnalfabetismoSerieCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const AnalfabetismoSerieCard = ({
  data,
  place,
  ...status
}: AnalfabetismoCardProps) => {
  const chart = useSvgChart();
  const anos = data.serie.map((point) => point.ano).join(", ");

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={anos ? `${place} · ${anos}` : place}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={ANALFABETISMO_CARD_INFO.serie} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map((point) => ({
          label: String(point.ano),
          values: [point.naoAlfabetizadas],
        }))}
        series={SERIES}
        valueLabel="Pessoas não alfabetizadas"
        formatValue={formatPessoas}
        formatLabel={formatPessoasCurto}
        formatTick={formatNumberAxis}
        showValues
        height={240}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
