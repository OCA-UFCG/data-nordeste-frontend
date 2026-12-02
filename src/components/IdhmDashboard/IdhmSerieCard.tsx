"use client";

import type { IdhmCardProps } from "@/components/IdhmDashboard/idhmCardProps";
import { useMediaQuery } from "@/components/Panel/layout/useMediaQuery";
import { IDHM_SERIE_INFO } from "@/components/IdhmDashboard/idhmInfo";
import {
  IDHM_CARD_TITLES,
  IDHM_VALUE_LABEL,
} from "@/components/IdhmDashboard/idhmTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { classifyIdhm } from "@/features/panels/idhm/idhmClasses";
import { formatIdhm, formatIdhmTick } from "@/features/panels/idhm/idhmFormat";
import type { IdhmPonto } from "@/features/panels/idhm/idhmPanel";

const TITLE = IDHM_CARD_TITLES.serie;

// A cor da coluna é a da faixa (`ID_SERIE` do protótipo); a série só nomeia.
const SERIES = [{ key: "idhm", label: IDHM_VALUE_LABEL, color: "#6D34CD" }];

const toGroup = ({ ano, idhm }: IdhmPonto): ColumnGroup => {
  const band = classifyIdhm(idhm);

  return {
    label: String(ano),
    values: [idhm],
    color: band.color,
    hint: band.label,
  };
};

// Altura das colunas (`--ch` do `.id-serie`): 400 px ao lado do mapa, 250
// no tablet e 180 no celular. O gráfico só desenha depois de medir a largura,
// então a media query já vale no primeiro desenho.
const useSerieHeight = () => {
  const phone = useMediaQuery("(max-width: 700px)");
  const tablet = useMediaQuery("(max-width: 1100px)");

  if (phone) return 180;

  return tablet ? 250 : 400;
};

const describeYears = (serie: readonly IdhmPonto[]) => {
  const anos = serie.map((point) => String(point.ano));

  return anos.length > 1
    ? `${anos.slice(0, -1).join(", ")} e ${anos[anos.length - 1]}`
    : anos.join("");
};

/**
 * Card da evolução do IDHM do município nos três Censos, qualquer que seja o
 * Ano do filtro. Cada coluna leva a cor da faixa de desenvolvimento.
 *
 * @example <IdhmSerieCard data={panel} place="Recife (PE)" state="ok" onRetry={retry} />
 */
export const IdhmSerieCard = ({ data, place, ...status }: IdhmCardProps) => {
  const chart = useSvgChart();
  const height = useSerieHeight();
  const anos = describeYears(data.serie);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={anos ? `${place} · ${anos}` : place}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={IDHM_SERIE_INFO} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map(toGroup)}
        series={SERIES}
        valueLabel={IDHM_VALUE_LABEL}
        formatValue={formatIdhm}
        formatTick={formatIdhmTick}
        showValues
        minMax={1}
        height={height}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
