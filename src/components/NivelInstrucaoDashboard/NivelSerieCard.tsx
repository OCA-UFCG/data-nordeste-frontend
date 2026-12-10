"use client";

import {
  NIVEL_SUPERIOR_CARD_INFO,
  NIVEL_SUPERIOR_CARD_TITLES,
  NIVEL_SUPERIOR_SERIE_PERIOD,
  NIVEL_SUPERIOR_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_SERIE_COLOR,
  NIVEL_SERIE_COLUMNS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import type { NivelSuperiorCardProps } from "@/components/NivelInstrucaoDashboard/nivelSuperiorCardProps";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatPessoas } from "@/features/panels/format";
import {
  formatAdultosEscala,
  formatAdultosTick,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";

const TITLE = NIVEL_SUPERIOR_CARD_TITLES.serie;

const SERIES = [
  {
    key: "adultos",
    label: NIVEL_SUPERIOR_VALUE_LABEL,
    color: NIVEL_SERIE_COLOR,
  },
];

const serieGroups = ({ serie }: NivelInstrucaoSuperiorData): ColumnGroup[] =>
  serie.map((point) => ({
    label: String(point.ano),
    values: [point.adultos],
  }));

/**
 * Card "Série temporal do número de adultos com superior completo": uma
 * coluna por censo, qualquer que seja o Ano do filtro. Rótulos e eixo na
 * escala do maior censo ("0,8 Mi", "2,0 Mi", "4,5 Mi"); o tooltip leva o
 * número inteiro.
 *
 * @example <NivelSerieCard data={superior} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelSerieCard = ({
  data,
  place,
  ...status
}: NivelSuperiorCardProps) => {
  const chart = useSvgChart();
  const maior = Math.max(0, ...data.serie.map((point) => point.adultos));

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${place} · ${NIVEL_SUPERIOR_SERIE_PERIOD}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={NIVEL_SUPERIOR_CARD_INFO.serie} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        showGrid={false}
        label={TITLE}
        groups={serieGroups(data)}
        series={SERIES}
        valueLabel={NIVEL_SUPERIOR_VALUE_LABEL}
        formatValue={formatPessoas}
        formatLabel={(value) => formatAdultosEscala(value, maior)}
        formatTick={(value) => formatAdultosTick(value, maior)}
        showValues
        look={NIVEL_SERIE_COLUMNS.look}
        height={NIVEL_SERIE_COLUMNS.height}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
