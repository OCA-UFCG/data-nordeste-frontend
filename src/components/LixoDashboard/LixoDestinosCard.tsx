"use client";

import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import { LIXO_DESTINOS_INFO } from "@/components/LixoDashboard/lixoDestinosInfo";
import {
  LIXO_CARD_TITLES,
  LIXO_VALUE_LABEL,
} from "@/components/LixoDashboard/lixoTexts";
import { LIXO_DESTINO_COLORS } from "@/components/LixoDashboard/lixoTheme";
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
  capitalizeScale,
  formatNumber,
  formatPercent,
  formatNumberCompact,
} from "@/features/panels/format";
import type { LixoContagem } from "@/features/panels/lixo/lixoPanel";
import { LIXO_DESTINOS } from "@/features/panels/lixo/lixoRows";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = LIXO_CARD_TITLES.destinos;

const destinoSlices = ({ destinos }: LixoContagem): ProtoDonutSlice[] =>
  LIXO_DESTINOS.map(({ key, label }) => ({
    key,
    label,
    value: destinos[key],
    color: LIXO_DESTINO_COLORS[key].color,
    textColor: LIXO_DESTINO_COLORS[key].ink,
  }));

const formatDomicilios = (value: number) => formatNumber(value);

// Duas casas no tooltip; a legenda em tabela escreve o % com uma.
const formatShare = (share: number) => formatPercent(share, 2);

// "18,8 Mi" no furo (o Figma escreve "19 Mi"; a casa decimal distingue
// recortes próximos). Abaixo de mil, o número inteiro.
const formatCentro = (total: number) =>
  capitalizeScale(formatNumberCompact(total, 1));

/**
 * Card "Domicílios por destino do lixo": rosca com a parte de cada destino e
 * o total de domicílios no furo; a legenda leva o percentual de cada um.
 *
 * @example <LixoDestinosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const LixoDestinosCard = ({ data, place, ...status }: LixoCardProps) => {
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
          <ProtoCardInfo title={TITLE} text={LIXO_DESTINOS_INFO} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={destinoSlices(data.totais)}
        centerValue={formatCentro(data.totais.total)}
        centerCaption="domicílios"
        valueLabel={LIXO_VALUE_LABEL}
        formatValue={formatDomicilios}
        formatShare={formatShare}
        legend="table"
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
