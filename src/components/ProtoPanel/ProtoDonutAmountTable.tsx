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
  buildDonutAmountTableLayout,
  type DonutAmountRow,
  type DonutAmountTableLayout,
} from "@/features/panels/donutAmountTable";
import {
  buildDonutGeometry,
  type DonutArc,
} from "@/features/panels/donutChart";

type AmountTableDonutProps = Extract<
  ProtoDonutChartProps,
  { variant: "center" }
>;

// Fio entre as linhas da tabela (`#EDECED` do protótipo). Literal: a imagem
// baixada não enxerga as variáveis CSS do painel.
const DIVIDER = "#EDECED";

// Número e frase no furo, fora do grupo escalado: o tamanho da letra vem do
// layout, proporcional ao anel.
const AmountTableCenter = ({
  layout,
  props,
}: {
  layout: DonutAmountTableLayout;
  props: AmountTableDonutProps;
}) => {
  const { center } = layout;

  return (
    <>
      <text
        x={center.x}
        y={center.valueY}
        textAnchor="middle"
        fontSize={center.valueFont}
        fontWeight={700}
        fill={INK}
      >
        {props.centerValue}
      </text>
      <text
        x={center.x}
        y={center.captionY}
        textAnchor="middle"
        fontSize={center.captionFont}
        fill={MUTED}
      >
        {props.centerCaption}
      </text>
    </>
  );
};

type AmountRowProps = {
  slice: ProtoDonutSlice;
  row: DonutAmountRow;
  layout: DonutAmountTableLayout;
};

// Bolinha e rótulo (até 2 linhas), à esquerda.
const AmountRowLabel = ({ slice, row, layout }: AmountRowProps) => {
  const { columns, type } = layout;

  return (
    <>
      <circle
        cx={columns.dotCx}
        cy={row.mid}
        r={type.dot / 2}
        fill={slice.color}
      />
      <text x={columns.labelX} y={row.labelY} fontSize={type.label} fill={INK}>
        {row.lines.map((line, index) => (
          <tspan key={line} x={columns.labelX} dy={index ? type.labelLine : 0}>
            {line}
          </tspan>
        ))}
      </text>
    </>
  );
};

// Número em negrito e % em cinza, alinhados à direita.
const AmountRowValues = ({
  row,
  layout,
  arc,
  props,
}: Omit<AmountRowProps, "slice"> & {
  arc: DonutArc;
  props: AmountTableDonutProps;
}) => {
  const { columns, type } = layout;

  return (
    <>
      <text
        x={columns.countRight}
        y={row.countY}
        textAnchor="end"
        fontSize={type.count}
        fontWeight={600}
        fill={INK}
      >
        {props.formatValue(arc.value)}
      </text>
      <text
        x={columns.right}
        y={row.shareY}
        textAnchor="end"
        fontSize={type.share}
        fill={MUTED}
      >
        {props.formatShare(arc.share)}
      </text>
    </>
  );
};

// Fio embaixo da linha, da bolinha à borda; a última linha não tem.
const AmountRowDivider = ({ row, layout }: Omit<AmountRowProps, "slice">) =>
  row.dividerY === null ? null : (
    <line
      x1={layout.columns.left}
      x2={layout.columns.right}
      y1={row.dividerY}
      y2={row.dividerY}
      stroke={DIVIDER}
      strokeWidth={1}
    />
  );

const AmountTableRows = ({
  arcs,
  layout,
  props,
}: DonutPartProps & {
  layout: DonutAmountTableLayout;
  props: AmountTableDonutProps;
}) => (
  <>
    {arcs.map((arc) => (
      <g key={props.slices[arc.index].key}>
        <AmountRowLabel
          slice={props.slices[arc.index]}
          row={layout.rows[arc.index]}
          layout={layout}
        />
        <AmountRowValues
          row={layout.rows[arc.index]}
          layout={layout}
          arc={arc}
          props={props}
        />
        <AmountRowDivider row={layout.rows[arc.index]} layout={layout} />
      </g>
    ))}
  </>
);

type AmountTableSvgProps = DonutPartProps & {
  layout: DonutAmountTableLayout;
  props: AmountTableDonutProps;
  svgRef?: Ref<SVGSVGElement>;
  onHover: (hover: DonutHover | null) => void;
};

// O anel é desenhado na geometria de 280 e escalado para o box do layout.
const AmountTableSvg = ({
  arcs,
  layout,
  props,
  svgRef,
  onHover,
}: AmountTableSvgProps) => {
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
      <AmountTableCenter layout={layout} props={props} />
      <AmountTableRows arcs={arcs} layout={layout} props={props} />
    </svg>
  );
};

/**
 * Rosca com a legenda em tabela com número e % (`legend="table"` com
 * `tableAmounts`): ao lado da rosca até a borda direita do card, ou embaixo
 * dela no estreito. A largura vem do DOM, então o SVG só nasce depois da
 * primeira medida, como na rosca lateral.
 *
 * @example <AmountTableDonutChart variant="center" legend="table" tableAmounts label="Adultos" slices={slices} centerValue="34,5 Mi" centerCaption="adultos" valueLabel="Adultos" formatValue={formatNumber} formatShare={(share) => formatPercent(share, 2)} />
 */
export const AmountTableDonutChart = ({
  svgRef,
  ...props
}: AmountTableDonutProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref, width } = useElementWidth();
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));
  const layout =
    width > 0
      ? buildDonutAmountTableLayout({
          width,
          labels: props.slices.map((slice) => slice.label),
          amounts: arcs.map((arc) => props.formatValue(arc.value)),
        })
      : null;

  return (
    <div ref={ref} className="w-full">
      {layout ? (
        <AmountTableSvg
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
