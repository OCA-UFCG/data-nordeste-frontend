"use client";

import type { EsgotamentoCardProps } from "@/components/EsgotamentoDashboard/esgotamentoCardProps";
import {
  ESGOTAMENTO_CARD_INFO,
  ESGOTAMENTO_CARD_TITLES,
  ESGOTAMENTO_REDE_LABEL,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_SERIE_COLOR } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatPercent } from "@/features/panels/format";

const TITLE = ESGOTAMENTO_CARD_TITLES.serie;

const SERIES = [
  {
    key: "rede",
    label: ESGOTAMENTO_REDE_LABEL,
    color: ESGOTAMENTO_SERIE_COLOR,
  },
];

// Eixo do Figma (0, 25 e 50%): o teto não desce de 50 num recorte baixo.
const AXIS_MIN_MAX = 50;

const YEARS = new Intl.ListFormat("pt-BR", {
  style: "long",
  type: "conjunction",
});

const formatTick = (value: number) => formatPercent(value, 0);

/**
 * Card "Dinâmica temporal…": uma coluna por censo com o % de domicílios na
 * rede geral ou pluvial, qualquer que seja o Ano do filtro.
 *
 * @example <EsgotamentoSerieCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const EsgotamentoSerieCard = ({
  data,
  place,
  ...status
}: EsgotamentoCardProps) => {
  const chart = useSvgChart();
  const anos = data.serie.map((point) => String(point.ano));
  const periodo = anos.length ? ` · ${YEARS.format(anos)}` : "";

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${place}${periodo}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={ESGOTAMENTO_CARD_INFO.serie} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map((point) => ({
          label: String(point.ano),
          values: [point.redePct],
        }))}
        series={SERIES}
        valueLabel={ESGOTAMENTO_REDE_LABEL}
        formatValue={formatPercent}
        formatTick={formatTick}
        showValues
        minMax={AXIS_MIN_MAX}
        height={250}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
