"use client";

import type { NivelGeralCardProps } from "@/components/NivelInstrucaoDashboard/nivelGeralCardProps";
import { NIVEL_GERAL_INFO } from "@/components/NivelInstrucaoDashboard/nivelGeralInfo";
import {
  NIVEL_DONUT_CENTER_LABEL,
  NIVEL_GERAL_CARD_TITLES,
  NIVEL_INSTRUCAO_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_COLORS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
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
  formatNumber,
  formatNumberCompact,
  formatPercent,
} from "@/features/panels/format";
import type { NivelTotal } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = NIVEL_GERAL_CARD_TITLES.niveis;

const nivelSlices = (niveis: NivelTotal[]): ProtoDonutSlice[] =>
  niveis.map(({ key, label, total }) => ({
    key,
    label,
    value: total,
    color: NIVEL_COLORS[key].color,
    textColor: NIVEL_COLORS[key].ink,
  }));

const formatAdultos = (value: number) => formatNumber(value);

// Duas casas, como o "44,63%" do Figma: no tooltip e na tabela.
const formatShare = (share: number) => formatPercent(share, 2);

// "34,5 Mi" no furo, como no Figma. Abaixo de mil, o número inteiro.
const formatCentro = (niveis: NivelTotal[]) =>
  formatNumberCompact(
    niveis.reduce((sum, { total }) => sum + total, 0),
    1,
  );

/**
 * Card "Adultos por nível de instrução": rosca com a parte de cada nível e o
 * total de adultos (25 anos ou mais) no furo; a tabela ao lado leva o número
 * de adultos e o % de cada nível (`tableAmounts`). Ocupa a largura toda da
 * aba Geral (Figma `19429:209438`).
 *
 * @example <NivelDonutCard data={geral} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelDonutCard = ({
  data,
  place,
  ...status
}: NivelGeralCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={NIVEL_GERAL_INFO.niveis} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={nivelSlices(data.niveis)}
        centerValue={formatCentro(data.niveis)}
        centerCaption={NIVEL_DONUT_CENTER_LABEL}
        valueLabel={NIVEL_INSTRUCAO_VALUE_LABEL}
        formatValue={formatAdultos}
        formatShare={formatShare}
        legend="table"
        tableAmounts
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
