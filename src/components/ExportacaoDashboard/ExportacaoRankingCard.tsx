"use client";

import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  type HBarLabelWidth,
  type HBarValueRoom,
  ProtoHBarChart,
} from "@/components/ProtoPanel/ProtoHBarChart";
import type { HBarRow } from "@/features/panels/hbarChart";

// Nomes de seção e de produto são longos ("Pastas de madeira ou de outras
// matérias…"): 180 px mostram o começo, como o Figma, e o tooltip traz o nome
// inteiro. No celular, 112.
export const EXPORTACAO_LABEL_WIDTH: HBarLabelWidth = {
  wide: 180,
  narrow: 112,
};

// Espaço à direita da maior barra para o valor mais longo ("$990,83 Mi"),
// também no celular, onde o padrão do gráfico (52 px) o cortaria.
const VALUE_ROOM: HBarValueRoom = { wide: 84, narrow: 72 };

export type ExportacaoRankingCardProps = {
  title: string;
  subtitle: string;
  info: string;
  rows: readonly HBarRow[];
  valueLabel: string;
  formatValue: (value: number) => string;
  labelWidth?: HBarLabelWidth;
  scale?: "linear" | "log";
  state: ProtoCardState;
  onRetry: () => void;
};

/**
 * Card de barras horizontais do painel (estados, seções, produtos, valor
 * médio e destinos): uma barra por linha, do maior para o menor, o valor
 * depois dela e o nome inteiro no tooltip.
 *
 * @example <ExportacaoRankingCard title="Top 10 destinos" subtitle="Nordeste · agosto de 2026" info="…" rows={rows} valueLabel="Valor líquido FOB (US$)" formatValue={formatDolares} state="ok" onRetry={retry} />
 */
export const ExportacaoRankingCard = ({
  title,
  subtitle,
  info,
  rows,
  valueLabel,
  formatValue,
  labelWidth = EXPORTACAO_LABEL_WIDTH,
  scale,
  ...status
}: ExportacaoRankingCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={subtitle}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={title} text={info} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      {rows.length ? (
        <ProtoHBarChart
          label={title}
          rows={rows}
          valueLabel={valueLabel}
          formatValue={formatValue}
          labelWidth={labelWidth}
          valueRoom={VALUE_ROOM}
          scale={scale}
          svgRef={chart.ref}
        />
      ) : (
        <p className="py-6 text-center text-sm text-grey-800">
          Sem exportação neste recorte.
        </p>
      )}
    </ProtoCard>
  );
};
