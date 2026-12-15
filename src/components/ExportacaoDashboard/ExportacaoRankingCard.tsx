"use client";

import type { ReactNode } from "react";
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
import { useProgressiveRows } from "@/components/ProtoPanel/useProgressiveRows";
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

// Caixa com rolagem: focável, para rolar pelo teclado, e com nome para o
// leitor de tela, como o "Role a lista" do protótipo. PERF: as linhas são
// montadas aos poucos conforme a rolagem (useProgressiveRows): a aba Produto
// lista todos os produtos do recorte, centenas de barras (feedback, 12/2026).
// `maxHeight` (px) troca os 300 px da classe, pelo `style`.
const ScrollingRanking = ({
  rows,
  maxHeight,
  renderChart,
}: {
  rows: readonly HBarRow[];
  maxHeight?: number;
  renderChart: (rows: readonly HBarRow[]) => ReactNode;
}) => {
  const { listRef, visibleRows, onScroll } = useProgressiveRows<
    HBarRow,
    HTMLDivElement
  >(rows);

  return (
    <div
      ref={listRef}
      onScroll={onScroll}
      tabIndex={0}
      role="group"
      aria-label="Lista com rolagem"
      style={maxHeight ? { maxHeight } : undefined}
      className="max-h-[300px] overflow-y-auto pr-1.5 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-(--proto-accent-strong)"
    >
      {renderChart(visibleRows)}
    </div>
  );
};

export type ExportacaoRankingCardProps = {
  title: string;
  subtitle: string;
  info: ReactNode;
  rows: readonly HBarRow[];
  valueLabel: string;
  formatValue: (value: number) => string;
  labelWidth?: HBarLabelWidth;
  scale?: "linear" | "log";

  // Aviso sem linhas no recorte (a importação diz "importação").
  emptyText?: string;

  // Lista inteira numa caixa com rolagem (países e seções da importação).
  scroll?: boolean;

  // Altura máxima da caixa com rolagem, em px (padrão: 300). A importação
  // a alinha ao card vizinho, para não sobrar lacuna embaixo da lista.
  scrollMaxHeight?: number;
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
  emptyText = "Sem exportação neste recorte.",
  scroll = false,
  scrollMaxHeight,
  ...status
}: ExportacaoRankingCardProps) => {
  const chart = useSvgChart();
  const chartFor = (shown: readonly HBarRow[]) => (
    <ProtoHBarChart
      label={title}
      rows={shown}
      valueLabel={valueLabel}
      formatValue={formatValue}
      labelWidth={labelWidth}
      valueRoom={VALUE_ROOM}
      scale={scale}
      svgRef={chart.ref}
    />
  );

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
        scroll ? (
          <ScrollingRanking
            rows={rows}
            maxHeight={scrollMaxHeight}
            renderChart={chartFor}
          />
        ) : (
          chartFor(rows)
        )
      ) : (
        <p className="py-6 text-center text-sm text-grey-800">{emptyText}</p>
      )}
    </ProtoCard>
  );
};
