"use client";

import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import {
  LIXO_CARD_TITLES,
  LIXO_COLETA_LABEL,
  LIXO_INFO,
  LIXO_SERIE_MOBILE_TITLE,
} from "@/components/LixoDashboard/lixoTexts";
import { LIXO_SERIE_COLOR } from "@/components/LixoDashboard/lixoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { formatPercent } from "@/features/panels/format";
import type { LixoSeriePonto } from "@/features/panels/lixo/lixoPanel";

const TITLE = LIXO_CARD_TITLES.serie;

const SERIES = [
  { key: "coleta", label: LIXO_COLETA_LABEL, color: LIXO_SERIE_COLOR },
];

const formatShare = (value: number) => formatPercent(value);
const formatTick = (value: number) => formatPercent(value, 0);

// "2010 e 2022", como o subtítulo do Figma.
const describeCensos = (serie: LixoSeriePonto[]) => {
  const anos = serie.map(({ ano }) => String(ano));

  return anos.length > 1
    ? `${anos.slice(0, -1).join(", ")} e ${anos[anos.length - 1]}`
    : anos.join("");
};

/**
 * Card da série dos censos: uma coluna por censo com o percentual de
 * domicílios com coleta de lixo, qualquer que seja o Ano do filtro.
 *
 * @example <LixoSerieCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const LixoSerieCard = ({ data, place, ...status }: LixoCardProps) => {
  const chart = useSvgChart();
  const censos = describeCensos(data.serie);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      mobileTitle={LIXO_SERIE_MOBILE_TITLE}
      subtitle={censos ? `${place} · ${censos}` : place}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={LIXO_INFO.serie} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map((point) => ({
          label: String(point.ano),
          values: [point.percentual],
        }))}
        series={SERIES}
        valueLabel={LIXO_COLETA_LABEL}
        formatValue={formatShare}
        formatTick={formatTick}
        showValues
        minMax={100}
        height={260}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
