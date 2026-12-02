"use client";

import { type Ref, useState } from "react";
import {
  DonutArcs,
  type DonutHover,
  type DonutPartProps,
  DonutTooltip,
  INK,
  MUTED,
  type ProtoDonutChartProps,
  type ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutParts";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildDonutGeometry,
  buildDonutSideLayout,
  DONUT_LEGEND_FONT,
  DONUT_LEGEND_INDENT,
  DONUT_LEGEND_LINE,
  type DonutArc,
  type DonutLegendBox,
  type DonutLegendRow,
  type DonutSideLayout,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

type SideDonutProps = Extract<ProtoDonutChartProps, { variant: "center" }>;

// Bolinha, nome (até 2 linhas) e percentual com uma casa, alinhado à direita.
const DonutSideRow = ({
  slice,
  arc,
  row,
  legend,
}: {
  slice: ProtoDonutSlice;
  arc: DonutArc;
  row: DonutLegendRow;
  legend: DonutLegendBox;
}) => (
  <g>
    <circle cx={legend.x + 5} cy={row.y + 8} r={5} fill={slice.color} />
    {row.lines.map((line, index) => (
      <text
        key={line}
        x={legend.x + DONUT_LEGEND_INDENT}
        y={row.y + 12 + index * DONUT_LEGEND_LINE}
        fontSize={DONUT_LEGEND_FONT}
        fill={INK}
      >
        {line}
      </text>
    ))}
    <text
      x={legend.x + legend.width}
      y={row.y + 12}
      textAnchor="end"
      fontSize={DONUT_LEGEND_FONT}
      fontWeight={600}
      fill={INK}
    >
      {formatPercent(arc.share, 1)}
    </text>
  </g>
);

// Número e frase no furo, fora do grupo escalado: o texto mantém o tamanho
// em px qualquer que seja a escala do anel.
const DonutSideCenter = ({
  layout,
  props,
}: {
  layout: DonutSideLayout;
  props: SideDonutProps;
}) => {
  const x = layout.donut.x + layout.donut.size / 2;
  const y = layout.donut.y + layout.donut.size / 2 + 4;

  return (
    <>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontSize={28}
        fontWeight={700}
        fill={INK}
      >
        {props.centerValue}
      </text>
      <text x={x} y={y + 20} textAnchor="middle" fontSize={13} fill={MUTED}>
        {props.centerCaption}
      </text>
    </>
  );
};

// O anel é desenhado na geometria de 280 e escalado para o box do layout.
const DonutSideSvg = ({
  arcs,
  layout,
  props,
  svgRef,
  onHover,
}: DonutPartProps & {
  layout: DonutSideLayout;
  props: SideDonutProps;
  svgRef?: Ref<SVGSVGElement>;
  onHover: (hover: DonutHover | null) => void;
}) => {
  const box = layout.donut;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="group"
      aria-label={props.label}
      fontFamily={PROTO_CHART_FONT}
      className="block h-auto w-full [font-variant-numeric:tabular-nums]"
    >
      <g
        transform={`translate(${box.x - box.inset} ${box.y - box.inset}) scale(${box.scale})`}
      >
        <DonutArcs arcs={arcs} props={props} onHover={onHover} />
      </g>
      <DonutSideCenter layout={layout} props={props} />
      {arcs.map((arc) => (
        <DonutSideRow
          key={props.slices[arc.index].key}
          slice={props.slices[arc.index]}
          arc={arc}
          row={layout.legend.rows[arc.index]}
          legend={layout.legend}
        />
      ))}
    </svg>
  );
};

// A largura vem do DOM: sem ela não há layout, então o SVG só nasce depois
// da primeira medida (mesmo padrão dos outros gráficos).
export const SideDonutChart = ({ svgRef, ...props }: SideDonutProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref, width } = useElementWidth();
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));
  const labels = props.slices.map((slice) => slice.label);
  const layout = width > 0 ? buildDonutSideLayout({ width, labels }) : null;

  return (
    <div ref={ref} className="w-full">
      {layout ? (
        <DonutSideSvg
          arcs={arcs}
          layout={layout}
          props={props}
          svgRef={svgRef}
          onHover={setHover}
        />
      ) : null}
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};
