"use client";

import type { SaudeCardProps } from "@/components/SaudeDashboard/saudeCardProps";
import {
  SAUDE_CARD_INFO,
  SAUDE_CARD_TITLES,
  SAUDE_VALUE_LABEL,
} from "@/components/SaudeDashboard/saudeTexts";
import { SAUDE_BAR_COLOR } from "@/components/SaudeDashboard/saudeTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import {
  formatNumberAxis,
  formatNumberCompact,
  formatPessoas,
} from "@/features/panels/format";
import { describeYearSpans } from "@/features/panels/yearSpans";

const TITLE = SAUDE_CARD_TITLES.evolucao;

const SERIES = [
  { key: "total", label: SAUDE_VALUE_LABEL, color: SAUDE_BAR_COLOR },
];

// Rótulo acima da coluna, como no protótipo ("47 mil").
const formatLabel = (value: number) => formatNumberCompact(value, 0);

/**
 * Card "Dinâmica temporal do número de estabelecimentos de saúde": uma coluna por ano
 * do CNES, qualquer que seja o Ano do filtro.
 *
 * @example <SaudeEvolucaoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const SaudeEvolucaoCard = ({
  data,
  place,
  ...status
}: SaudeCardProps) => {
  const chart = useSvgChart();

  // Feedback dos painéis (12/2026): "2010 a 2025" dizia que havia dados entre
  // 2011 e 2019; a série tem 2010 e de 2020 em diante.
  const anos = describeYearSpans(data.serie.map((point) => point.ano));
  const periodo = anos ? ` · ${anos}` : "";

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${place}${periodo}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={SAUDE_CARD_INFO.evolucao} />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={data.serie.map((point) => ({
          label: String(point.ano),
          values: [point.total],
        }))}
        series={SERIES}
        valueLabel={SAUDE_VALUE_LABEL}
        formatValue={formatPessoas}
        formatLabel={formatLabel}
        formatTick={formatNumberAxis}
        showValues
        height={250}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
