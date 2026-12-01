"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import {
  buildDonutArcs,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIZE,
  DONUT_STROKE,
  type DonutArcGeometry,
  type DonutSlice,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const MUTED = "#595557";

// A legenda vai dentro do SVG, para a imagem baixada levá-la: uma linha por
// fatia abaixo da rosca.
const LEGEND_ROW = 22;

// `textColor`: o percentual sobre o traço, branco na fatia escura.
export type ProtoDonutSlice = DonutSlice & { textColor: string };

type DonutArc = ProtoDonutSlice & DonutArcGeometry;

export type ProtoDonutChartProps = {
  label: string;
  slices: readonly ProtoDonutSlice[];

  // Número e frase no furo da rosca ("89.395", "em território").
  centerValue: string;
  centerCaption: string;
  valueLabel: string;
  formatValue: (value: number) => string;
  svgRef?: Ref<SVGSVGElement>;
};

type DonutHover = { arc: DonutArc } & TooltipAt;

const sharePercent = (arc: DonutArc, digits: number) =>
  formatPercent(arc.share * 100, digits);

const DonutArcs = ({
  arcs,
  onHover,
}: {
  arcs: DonutArc[];
  onHover: (hover: DonutHover | null) => void;
}) => (
  <>
    {arcs.map((arc) => (
      <circle
        key={arc.label}
        r={DONUT_RADIUS}
        cx={DONUT_CENTER}
        cy={DONUT_CENTER}
        fill="none"
        stroke={arc.color}
        strokeWidth={DONUT_STROKE}
        strokeDasharray={arc.dashArray}
        strokeDashoffset={arc.dashOffset}
        transform={`rotate(-90 ${DONUT_CENTER} ${DONUT_CENTER})`}
        onPointerEnter={(event) =>
          onHover({ arc, x: event.clientX, y: event.clientY })
        }
        onPointerMove={(event) =>
          onHover({ arc, x: event.clientX, y: event.clientY })
        }
        onPointerLeave={() => onHover(null)}
      />
    ))}
    {arcs.map((arc) => (
      <text
        key={arc.label}
        x={arc.labelX}
        y={arc.labelY}
        textAnchor="middle"
        fontSize={12}
        fontWeight={600}
        fill={arc.textColor}
        pointerEvents="none"
      >
        {sharePercent(arc, 0)}
      </text>
    ))}
  </>
);

const DonutLegend = ({ arcs }: { arcs: DonutArc[] }) => (
  <>
    {arcs.map((arc, index) => {
      const y = DONUT_SIZE + 16 + index * LEGEND_ROW;

      return (
        <g key={arc.label} transform={`translate(${DONUT_CENTER - 80} ${y})`}>
          <circle r={5} cx={5} cy={-4} fill={arc.color} />
          <text x={16} fontSize={12} fill={INK}>
            {`${arc.label} (${sharePercent(arc, 2)})`}
          </text>
        </g>
      );
    })}
  </>
);

/**
 * Rosca em SVG dos painéis (`terrBody` do protótipo): uma fatia por parte,
 * com o percentual sobre o traço, um número no furo e a legenda embaixo.
 * Passe o mouse numa fatia para ver o valor.
 *
 * @example <ProtoDonutChart label="Residência" slices={[{ label: "Em território", value: 89_395, color: "#AA2C51", textColor: "#fff" }]} centerValue="89.395" centerCaption="em território" valueLabel="Pessoas" formatValue={formatPessoas} />
 */
export const ProtoDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const arcs = buildDonutArcs(props.slices);
  const height = DONUT_SIZE + 8 + arcs.length * LEGEND_ROW;

  return (
    <div className="flex justify-center py-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${DONUT_SIZE} ${height}`}
        role="img"
        aria-label={`${props.label}: ${props.slices.map((slice) => `${slice.label} ${props.formatValue(slice.value)}`).join(", ")}`}
        fontFamily={PROTO_CHART_FONT}
        className="h-auto w-[min(100%,320px)] [font-variant-numeric:tabular-nums]"
      >
        <DonutArcs arcs={arcs} onHover={setHover} />
        <text
          x={DONUT_CENTER}
          y={DONUT_CENTER}
          textAnchor="middle"
          fontSize={24}
          fontWeight={600}
          fill={INK}
        >
          {props.centerValue}
        </text>
        <text
          x={DONUT_CENTER}
          y={DONUT_CENTER + 20}
          textAnchor="middle"
          fontSize={13}
          fill={MUTED}
        >
          {props.centerCaption}
        </text>
        <DonutLegend arcs={arcs} />
      </svg>
      {hover ? (
        <ProtoTooltip
          at={hover}
          title={hover.arc.label}
          rows={[
            {
              color: hover.arc.color,
              label: props.valueLabel,
              value: `${props.formatValue(hover.arc.value)} (${sharePercent(hover.arc, 2)})`,
            },
          ]}
        />
      ) : null}
    </div>
  );
};
