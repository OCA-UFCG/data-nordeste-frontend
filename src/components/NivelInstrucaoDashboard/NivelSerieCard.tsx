"use client";

import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NIVEL_ETAPA_INFO } from "@/components/NivelInstrucaoDashboard/nivelEtapaInfo";
import {
  NIVEL_ETAPA_TEXTS,
  NIVEL_SERIE_PERIOD,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_SERIE_COLOR,
  NIVEL_SERIE_COLUMNS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatPessoas } from "@/features/panels/format";
import {
  formatAdultosEscala,
  formatAdultosTick,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoFormat";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";

const serieGroups = ({ serie }: NivelEtapaData): ColumnGroup[] =>
  serie.map((point) => ({
    label: String(point.ano),
    values: [point.adultos],
  }));

/**
 * Card "Dinâmica temporal do número de adultos …" da etapa: uma coluna por
 * censo, qualquer que seja o Ano do filtro. Rótulos e eixo na escala do maior
 * censo ("0,8 Mi", "2,0 Mi", "4,5 Mi"); o tooltip leva o número inteiro.
 *
 * @example <NivelSerieCard nivel="sup" data={superior} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelSerieCard = ({
  nivel,
  data,
  place,
  ...status
}: NivelEtapaCardProps) => {
  const chart = useSvgChart();
  const maior = Math.max(0, ...data.serie.map((point) => point.adultos));
  const { serie: title, valueLabel } = NIVEL_ETAPA_TEXTS[nivel];
  const series = [
    { key: "adultos", label: valueLabel, color: NIVEL_SERIE_COLOR },
  ];

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={`${place} · ${NIVEL_SERIE_PERIOD}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo
            title={title}
            text={protoInfoContent(NIVEL_ETAPA_INFO[nivel].serie)}
          />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        showGrid={false}
        label={title}
        groups={serieGroups(data)}
        series={series}
        valueLabel={valueLabel}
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
