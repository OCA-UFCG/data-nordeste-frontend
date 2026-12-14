"use client";

import type { ImunizacaoCardProps } from "@/components/ImunizacaoDashboard/imunizacaoCardProps";
import {
  IMUNIZACAO_CARD_TITLES,
  IMUNIZACAO_INFO,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatNumber, formatNumberAxis } from "@/features/panels/format";
import type { DosesPublico } from "@/features/panels/imunizacao/imunizacaoPanel";

const TITLE = IMUNIZACAO_CARD_TITLES.publicos;

// Cores das colunas do Figma ("Doses aplicadas" #FFA2A8, "Meta" #FD6C76).
const SERIES = [
  { key: "doses", label: "Doses aplicadas", color: "#FFA2A8" },
  { key: "meta", label: "Meta (população-alvo)", color: "#FD6C76" },
] as const;

// Rótulos curtos para o gráfico estreito (celular).
const SHORT_LABELS: Record<string, string> = {
  "Menores de 1 ano de idade": "< 1 ano",
  "1 ano de idade": "1 ano",
  "Multifaixa etária": "Multifaixa",
};

const publicoGroups = (publicos: DosesPublico[]): ColumnGroup[] =>
  publicos.map(({ publicoAlvo, doses, publico }) => ({
    label: publicoAlvo,
    shortLabel: SHORT_LABELS[publicoAlvo],
    values: publico > 0 ? [doses, publico] : [null, null],
  }));

/**
 * Card "Meta e doses aplicadas por público-alvo" (linha B do Figma): para
 * cada público etário do calendário, as doses aplicadas ao lado da meta
 * (população-alvo).
 *
 * @example <ImunizacaoPublicosCard data={panel} place="Nordeste · 2025" state="ok" onRetry={retry} />
 */
export const ImunizacaoPublicosCard = ({
  data,
  place,
  ...status
}: ImunizacaoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${place} · por público-alvo etário`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(IMUNIZACAO_INFO.publicos)}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={TITLE}
        groups={publicoGroups(data.publicos)}
        series={SERIES}
        valueLabel="Total"
        formatValue={(value) => formatNumber(value)}
        formatTick={(value) => formatNumberAxis(value)}
        height={260}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
