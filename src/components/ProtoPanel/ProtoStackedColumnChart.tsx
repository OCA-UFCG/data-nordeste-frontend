"use client";

import { type Ref, useState } from "react";
import {
  PROTO_CHART_INK,
  ProtoChartAxis,
} from "@/components/ProtoPanel/ProtoChartAxis";
import {
  type ProtoLegendSeries,
  ProtoSeriesLegend,
  useSeriesVisibility,
} from "@/components/ProtoPanel/ProtoSeriesLegend";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import { textWidth } from "@/features/panels/mapPosterText";
import {
  buildStackedColumnGeometry,
  type StackedColumnGeometry,
  type StackedColumnGroup,
  type StackedSegment,
} from "@/features/panels/stackedColumnChart";

// `ink`: cor do número escrito dentro do trecho (escuro nos tons claros).
export type ProtoStackedSeries = ProtoLegendSeries<string> & { ink?: string };

export type ProtoStackedColumnChartProps = {
  groups: readonly StackedColumnGroup[];

  // Nome do gráfico para leitores de tela (o título do card).
  label: string;

  // Uma série por valor de `groups[].values`, de baixo para cima; com mais
  // de uma, a legenda aparece e esconde séries.
  series: readonly ProtoStackedSeries[];
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;

  // Número escrito na coluna: acima (abaixo, se negativo) na série única,
  // dentro de cada trecho quando empilhada (some do trecho pequeno demais).
  formatLabel?: (value: number) => string;
  height: number;
  svgRef?: Ref<SVGSVGElement>;
};

const LABEL = { size: 11, weight: 600 } as const;

// Folga mínima em volta do número dentro do trecho.
const LABEL_ROOM = { x: 4, y: 14 };

type Hover = { group: number } & TooltipAt;

const OuterLabel = ({
  segment,
  text,
}: {
  segment: StackedSegment;
  text: string;
}) => (
  <text
    x={segment.x + segment.width / 2}
    y={segment.value < 0 ? segment.y + segment.height + 13 : segment.y - 5}
    textAnchor="middle"
    fontSize={LABEL.size}
    fontWeight={LABEL.weight}
    fill={PROTO_CHART_INK}
  >
    {text}
  </text>
);

const innerLabelFits = (segment: StackedSegment, text: string) =>
  segment.height >= LABEL_ROOM.y &&
  textWidth(text, LABEL.size, LABEL.weight) + LABEL_ROOM.x <= segment.width;

const InnerLabel = ({
  segment,
  text,
  ink,
}: {
  segment: StackedSegment;
  text: string;
  ink: string;
}) =>
  innerLabelFits(segment, text) ? (
    <text
      x={segment.x + segment.width / 2}
      y={segment.y + segment.height / 2 + 4}
      textAnchor="middle"
      fontSize={LABEL.size}
      fontWeight={LABEL.weight}
      fill={ink}
      pointerEvents="none"
    >
      {text}
    </text>
  ) : null;

const SegmentLabel = ({
  segment,
  stacked,
  series,
  formatLabel,
}: {
  segment: StackedSegment;
  stacked: boolean;
  series: ProtoStackedSeries;
  formatLabel: (value: number) => string;
}) => {
  const text = formatLabel(segment.value);

  return stacked ? (
    <InnerLabel segment={segment} text={text} ink={series.ink ?? "#ffffff"} />
  ) : (
    <OuterLabel segment={segment} text={text} />
  );
};

const Segments = ({
  geometry,
  series,
  stacked,
  formatLabel,
  onHover,
}: {
  geometry: StackedColumnGeometry;
  series: readonly ProtoStackedSeries[];
  stacked: boolean;
  formatLabel?: (value: number) => string;
  onHover: (hover: Hover | null) => void;
}) => (
  <>
    {geometry.segments.map((segment) => (
      <g key={`${segment.group}-${segment.series}`}>
        <rect
          x={segment.x}
          y={segment.y}
          width={segment.width}
          height={Math.max(1, segment.height)}
          fill={series[segment.series].color}
          onPointerEnter={(event) =>
            onHover({
              group: segment.group,
              x: event.clientX,
              y: event.clientY,
            })
          }
          onPointerMove={(event) =>
            onHover({
              group: segment.group,
              x: event.clientX,
              y: event.clientY,
            })
          }
          onPointerLeave={() => onHover(null)}
        />
        {formatLabel ? (
          <SegmentLabel
            segment={segment}
            stacked={stacked}
            series={series[segment.series]}
            formatLabel={formatLabel}
          />
        ) : null}
      </g>
    ))}
  </>
);

// Tooltip do grupo: uma linha por série visível, de cima para baixo.
const tooltipRows = (
  geometry: StackedColumnGeometry,
  group: number,
  props: ProtoStackedColumnChartProps,
) =>
  geometry.segments
    .filter((segment) => segment.group === group)
    .reverse()
    .map((segment) => ({
      color: props.series[segment.series].color,
      label: props.series[segment.series].label,
      value: props.formatValue(segment.value),
    }));

/**
 * Gráfico de colunas em SVG com séries empilhadas e valores negativos abaixo
 * do zero (a corrente e o saldo da balança comercial), com tooltip por
 * coluna e legenda que esconde séries. O `svgRef` vai para o "Baixar imagem"
 * do card (`useSvgChart`).
 *
 * @example <ProtoStackedColumnChart label="Saldo" groups={[{ label: "Jan", values: [-0.6e9] }]} series={[{ key: "saldo", label: "Saldo", color: "#F79339" }]} formatValue={formatDolares} formatTick={formatDolaresAxis} height={240} />
 */
export const ProtoStackedColumnChart = ({
  svgRef,
  ...props
}: ProtoStackedColumnChartProps) => {
  const { ref, width } = useElementWidth();
  const [hover, setHover] = useState<Hover | null>(null);
  const legend = useSeriesVisibility(props.series);
  const geometry = width
    ? buildStackedColumnGeometry({
        width,
        height: props.height,
        groups: props.groups,
        visible: legend.visible,
      })
    : null;
  const stacked = props.series.length > 1;
  const hovered = hover ? props.groups[hover.group] : null;

  return (
    <div className="flex min-w-0 flex-col">
      {stacked ? (
        <ProtoSeriesLegend
          series={props.series}
          hidden={legend.hidden}
          onToggle={legend.toggle}
        />
      ) : null}
      <div ref={ref} className="relative" style={{ minHeight: props.height }}>
        {geometry ? (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            height={geometry.height}
            role="group"
            aria-label={props.label}
            fontFamily={PROTO_CHART_FONT}
            className="block w-full overflow-visible [font-variant-numeric:tabular-nums]"
          >
            <ProtoChartAxis
              geometry={{ ...geometry, labels: geometry.groups }}
              formatTick={props.formatTick}
            />
            <Segments
              geometry={geometry}
              series={props.series}
              stacked={stacked}
              formatLabel={props.formatLabel}
              onHover={setHover}
            />
          </svg>
        ) : null}
        {hover && hovered && geometry ? (
          <ProtoTooltip
            at={hover}
            title={hovered.title ?? hovered.label}
            rows={tooltipRows(geometry, hover.group, props)}
          />
        ) : null}
      </div>
    </div>
  );
};
