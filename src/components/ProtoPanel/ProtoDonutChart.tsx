"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildDonutArcs,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RADIUS,
  DONUT_SIZE,
  DONUT_STROKE,
  DONUT_TABLE_WIDTH,
  type DonutArcGeometry,
  type DonutSlice,
  type DonutTableLayout,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const MUTED = "#595557";

// A legenda vai dentro do SVG, para a imagem baixada levá-la: uma linha por
// fatia abaixo da rosca.
const LEGEND_ROW = 22;

// Legenda em tabela: ao lado da rosca a partir desta largura do gráfico (a
// coluna de um card de meia largura no desktop); abaixo, embaixo dela.
const TABLE_SIDE_MIN_WIDTH = 520;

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

  // "center" (padrão): legenda centrada embaixo e o % sobre o traço.
  // "table": rótulo e % alinhado à direita, ao lado da rosca quando cabe; sem
  // o % sobre o traço, que não cabe em fatias finas (0,3% no destino do lixo).
  legend?: "center" | "table";
  svgRef?: Ref<SVGSVGElement>;
};

type DonutHover = { arc: DonutArc } & TooltipAt;

const sharePercent = (arc: DonutArc, digits: number) =>
  formatPercent(arc.share * 100, digits);

const ArcLabels = ({ arcs }: { arcs: DonutArc[] }) =>
  arcs.map((arc) => (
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
  ));

const DonutArcs = ({
  arcs,
  withLabels,
  onHover,
}: {
  arcs: DonutArc[];
  withLabels: boolean;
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
    {withLabels ? <ArcLabels arcs={arcs} /> : null}
  </>
);

const DonutCenter = ({
  value,
  caption,
}: {
  value: string;
  caption: string;
}) => (
  <>
    <text
      x={DONUT_CENTER}
      y={DONUT_CENTER}
      textAnchor="middle"
      fontSize={24}
      fontWeight={600}
      fill={INK}
    >
      {value}
    </text>
    <text
      x={DONUT_CENTER}
      y={DONUT_CENTER + 20}
      textAnchor="middle"
      fontSize={13}
      fill={MUTED}
    >
      {caption}
    </text>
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

// Uma linha por fatia: bolinha, rótulo (quebrado em linhas) e o % à direita.
const DonutTableLegend = ({
  arcs,
  layout,
}: {
  arcs: DonutArc[];
  layout: DonutTableLayout;
}) =>
  arcs.map((arc, index) => {
    const row = layout.rows[index];

    return (
      <g key={arc.label} transform={`translate(${layout.legendX} ${row.y})`}>
        <circle r={5} cx={5} cy={-4} fill={arc.color} />
        <text x={16} fontSize={12} fill={INK}>
          {row.lines.map((line, lineIndex) => (
            <tspan key={line} x={16} dy={lineIndex === 0 ? 0 : 15}>
              {line}
            </tspan>
          ))}
        </text>
        <text
          x={DONUT_TABLE_WIDTH}
          textAnchor="end"
          fontSize={12}
          fontWeight={600}
          fill={INK}
        >
          {sharePercent(arc, 1)}
        </text>
      </g>
    );
  });

// O viewBox e a posição da rosca em cada modo de legenda.
const donutFrame = (
  arcs: DonutArc[],
  legend: "center" | "table",
  width: number,
) => {
  if (legend === "center") {
    return {
      width: DONUT_SIZE,
      height: DONUT_SIZE + 8 + arcs.length * LEGEND_ROW,
      donutX: 0,
      table: null,
    };
  }
  const table = buildDonutTableLayout(
    arcs.map((arc) => arc.label),
    width >= TABLE_SIDE_MIN_WIDTH,
  );

  return { ...table, table };
};

// A letra fica perto de 12 px: a tabela ao lado ocupa a coluna do card; a
// empilhada (300 px de viewBox) não passa de 360 px.
const svgWidthClass = (frame: ReturnType<typeof donutFrame>) => {
  if (!frame.table) return "w-[min(100%,320px)]";

  return frame.table.donutX === 0
    ? "w-full max-w-[620px]"
    : "w-full max-w-[360px]";
};

const DonutTooltip = ({
  hover,
  valueLabel,
  formatValue,
}: {
  hover: DonutHover;
  valueLabel: string;
  formatValue: (value: number) => string;
}) => (
  <ProtoTooltip
    at={hover}
    title={hover.arc.label}
    rows={[
      {
        color: hover.arc.color,
        label: valueLabel,
        value: `${formatValue(hover.arc.value)} (${sharePercent(hover.arc, 2)})`,
      },
    ]}
  />
);

/**
 * Rosca em SVG dos painéis (`terrBody` do protótipo): uma fatia por parte,
 * com o percentual sobre o traço, um número no furo e a legenda embaixo.
 * Com `legend="table"`, a legenda leva o % de cada parte e vai ao lado da
 * rosca quando há largura. Passe o mouse numa fatia para ver o valor.
 *
 * @example <ProtoDonutChart label="Residência" slices={[{ label: "Em território", value: 89_395, color: "#AA2C51", textColor: "#fff" }]} centerValue="89.395" centerCaption="em território" valueLabel="Pessoas" formatValue={formatPessoas} />
 */
export const ProtoDonutChart = ({
  svgRef,
  legend = "center",
  ...props
}: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref: boxRef, width } = useElementWidth();
  const arcs = buildDonutArcs(props.slices);
  const frame = donutFrame(arcs, legend, width);
  const isTable = frame.table !== null;

  return (
    <div ref={boxRef} className="flex justify-center py-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        role="img"
        aria-label={`${props.label}: ${props.slices.map((slice) => `${slice.label} ${props.formatValue(slice.value)}`).join(", ")}`}
        fontFamily={PROTO_CHART_FONT}
        className={`h-auto [font-variant-numeric:tabular-nums] ${svgWidthClass(frame)}`}
      >
        <g transform={`translate(${frame.donutX} 0)`}>
          <DonutArcs arcs={arcs} withLabels={!isTable} onHover={setHover} />
          <DonutCenter
            value={props.centerValue}
            caption={props.centerCaption}
          />
        </g>
        {frame.table ? (
          <DonutTableLegend arcs={arcs} layout={frame.table} />
        ) : (
          <DonutLegend arcs={arcs} />
        )}
      </svg>
      {hover ? (
        <DonutTooltip
          hover={hover}
          valueLabel={props.valueLabel}
          formatValue={props.formatValue}
        />
      ) : null}
    </div>
  );
};
