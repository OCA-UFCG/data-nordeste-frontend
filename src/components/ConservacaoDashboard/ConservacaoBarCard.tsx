"use client";

import type { ReactNode } from "react";
import { ConservacaoCardActions } from "@/components/ConservacaoDashboard/ConservacaoCardActions";
import { CONSERVACAO_AREA_LABEL } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { formatHectares } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { useSvgChart } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoHBarChart,
  type HBarLabelWidth,
} from "@/components/ProtoPanel/ProtoHBarChart";
import type { ConservacaoBar } from "@/features/panels/conservacao/conservacaoPanel";
import type { HBarRow, HBarSize } from "@/features/panels/hbarChart";

export type ConservacaoBarCardProps = {
  title: string;
  mobileTitle?: string;
  subtitle: string;
  info: ReactNode;
  bars: readonly ConservacaoBar[];
  color: string;
  labelWidth: HBarLabelWidth;
  state: ProtoCardState;
  onRetry: () => void;

  // A lista das maiores UCs, como no Figma: no desktop, linhas compactas de
  // 24 px (as 15 cabem na altura da rosca, sem rolagem); no celular, o nome
  // vai em cima da barra e a lista rola dentro do card.
  scroll?: boolean;
};

/**
 * Linhas das barras, já ordenadas pela consulta (maior área primeiro).
 *
 * @example conservacaoBarRows([{ label: "Parque", areaHa: 3782170.88 }], "#596E1D")[0].value // 3782170.88
 */
export const conservacaoBarRows = (
  bars: readonly ConservacaoBar[],
  color: string,
): HBarRow[] =>
  bars.map((bar) => ({ label: bar.label, value: bar.areaHa, color }));

// Linhas de 24 px e barras de 16 px: as 15 maiores cabem na altura da rosca
// ao lado (Figma). No celular, o nome vai em cima da barra e isto não vale.
const MAIORES_SIZE: HBarSize = { row: 24, bar: 16 };

const SCROLL_CLASS =
  "[scrollbar-width:thin] max-[700px]:max-h-[340px] max-[700px]:overflow-y-auto max-[700px]:pr-1.5";

/**
 * Card de barras horizontais de área em hectares: as maiores UCs e a área por
 * categoria de cada grupo de manejo.
 *
 * @example <ConservacaoBarCard title="Área por Grupo Proteção Integral" subtitle="Nordeste · em hectares · todos os anos" info={info} bars={panel.integral} color="#596E1D" labelWidth={{ wide: 160, narrow: 110 }} state="ok" onRetry={retry} />
 */
export const ConservacaoBarCard = ({
  title,
  mobileTitle,
  subtitle,
  info,
  bars,
  color,
  labelWidth,
  scroll = false,
  ...status
}: ConservacaoBarCardProps) => {
  const chart = useSvgChart();
  const bar = (
    <ProtoHBarChart
      label={title}
      rows={conservacaoBarRows(bars, color)}
      labelWidth={labelWidth}
      valueLabel={CONSERVACAO_AREA_LABEL}
      formatValue={formatHectares}
      wrapLabels="narrow"
      size={scroll ? MAIORES_SIZE : undefined}
      labelsAboveNarrow={scroll}
      svgRef={chart.ref}
    />
  );

  return (
    <ProtoCard
      {...status}
      title={title}
      mobileTitle={mobileTitle}
      subtitle={subtitle}
      kind="rank"
      bodyClassName="flex flex-col justify-center"
      actions={
        <ConservacaoCardActions title={title} info={info} chart={chart} />
      }
    >
      {scroll ? (
        <div
          className={SCROLL_CLASS}
          tabIndex={0}
          role="group"
          aria-label="Lista com rolagem"
        >
          {bar}
        </div>
      ) : (
        bar
      )}
    </ProtoCard>
  );
};
