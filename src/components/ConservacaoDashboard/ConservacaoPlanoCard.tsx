"use client";

import { ConservacaoCardActions } from "@/components/ConservacaoDashboard/ConservacaoCardActions";
import type { ConservacaoCardProps } from "@/components/ConservacaoDashboard/conservacaoCardProps";
import {
  CONSERVACAO_CARD_INFO,
  CONSERVACAO_CARD_TITLES,
  CONSERVACAO_PLANO_LABEL,
  CONSERVACAO_PLANO_LABELS,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_COLORS } from "@/components/ConservacaoDashboard/conservacaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { useSvgChart } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoDonutChart,
  type ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutChart";
import { describeConservacaoPlaceYear } from "@/features/panels/conservacao/conservacaoPlace";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";
import { formatNumber, formatPercent } from "@/features/panels/format";

const { title: TITLE } = CONSERVACAO_CARD_TITLES.plano;

// "Unidades de Conservação" e "509 (64,68%)" numa linha só: 278 px medidos no
// navegador (14/12/2026), com folga para "100,00%" (Doc, seção 20).
const TOOLTIP_WIDTH = "max-w-[290px]";

// Ordem da legenda do Figma: Sim, Não, Sem informação.
const PLANO_KEYS = ["sim", "nao", "semInfo"] as const;

/**
 * Fatias da rosca do plano de manejo, na ordem da legenda do Figma.
 *
 * @example planoSlices(panel)[0] // { key: "sim", label: "Sim", value: 140, color: "#97B42E" }
 */
export const planoSlices = ({
  plano,
}: ConservacaoPanelData): ProtoDonutSlice[] =>
  PLANO_KEYS.map((key) => ({
    key,
    label: CONSERVACAO_PLANO_LABELS[key],
    value: plano[key],
    color: CONSERVACAO_COLORS[key],
  }));

/**
 * Card "Existência de Plano de Manejo": rosca com as UCs com, sem e sem
 * informação de plano, e o total no furo ("738 unidades").
 *
 * @example <ConservacaoPlanoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const ConservacaoPlanoCard = ({
  data,
  place,
  ...status
}: ConservacaoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={describeConservacaoPlaceYear(place, data.filters.anos)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <ConservacaoCardActions
          title={TITLE}
          info={CONSERVACAO_CARD_INFO.plano}
          chart={chart}
        />
      }
    >
      <ProtoDonutChart
        variant="center"
        label={TITLE}
        slices={planoSlices(data)}
        centerValue={formatNumber(data.resumo?.total ?? 0)}
        centerCaption="unidades"
        legend="row"
        valueLabel={CONSERVACAO_PLANO_LABEL}
        formatValue={formatNumber}
        formatShare={(share) => formatPercent(share, 2)}
        tooltipWidthClassName={TOOLTIP_WIDTH}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
