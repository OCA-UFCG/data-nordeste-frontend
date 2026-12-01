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
  buildDonutSideLayout,
  DONUT_CENTER,
  DONUT_LEGEND_FONT,
  DONUT_LEGEND_INDENT,
  DONUT_LEGEND_LINE,
  DONUT_RADIUS,
  DONUT_SIZE,
  DONUT_STROKE,
  type DonutArcGeometry,
  type DonutLegendBox,
  type DonutLegendRow,
  type DonutSideLayout,
  type DonutSlice,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const MUTED = "#595557";

// `textColor`: o percentual sobre o traço, branco na fatia escura.
export type ProtoDonutSlice = DonutSlice & { textColor: string };

type DonutArc = ProtoDonutSlice & DonutArcGeometry;

// "abaixo" é o padrão dos painéis; "lateral" é o do card de cisternas.
export type DonutLayout = "abaixo" | "lateral";

export type ProtoDonutChartProps = {
  label: string;
  slices: readonly ProtoDonutSlice[];

  // Número e frase no furo da rosca ("89.395", "em território").
  centerValue: string;
  centerCaption: string;
  valueLabel: string;
  formatValue: (value: number) => string;

  // "lateral": legenda ao lado da rosca (embaixo no celular) e sem percentual
  // sobre o traço, que passa para a legenda.
  layout?: DonutLayout;
  svgRef?: Ref<SVGSVGElement>;
};

type DonutHover = { arc: DonutArc } & TooltipAt;

const sharePercent = (arc: DonutArc, digits: number) =>
  formatPercent(arc.share * 100, digits);

// `withLabels` falso tira o percentual do traço: o layout lateral põe o
// percentual na legenda, então o traço fica limpo.
const DonutArcs = ({
  arcs,
  onHover,
  withLabels = true,
}: {
  arcs: DonutArc[];
  onHover: (hover: DonutHover | null) => void;
  withLabels?: boolean;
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
    {withLabels
      ? arcs.map((arc) => (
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
        ))
      : null}
  </>
);

type DonutCenterProps = {
  x: number;
  y: number;
  value: string;
  caption: string;
  valueSize: number;
  valueWeight: number;
  captionSize: number;
  captionOffset: number;
};

// Número e frase no furo: os dois layouts só diferem no tamanho e no peso.
const DonutCenter = ({
  x,
  y,
  value,
  caption,
  valueSize,
  valueWeight,
  captionSize,
  captionOffset,
}: DonutCenterProps) => (
  <>
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontSize={valueSize}
      fontWeight={valueWeight}
      fill={INK}
    >
      {value}
    </text>
    <text
      x={x}
      y={y + captionOffset}
      textAnchor="middle"
      fontSize={captionSize}
      fill={MUTED}
    >
      {caption}
    </text>
  </>
);

// A legenda vai dentro do SVG, para a imagem baixada levá-la: uma linha por
// fatia abaixo da rosca.
const LEGEND_ROW = 22;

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

const donutAriaLabel = (props: ProtoDonutChartProps): string =>
  `${props.label}: ${props.slices.map((slice) => `${slice.label} ${props.formatValue(slice.value)}`).join(", ")}`;

const DonutTooltip = ({
  hover,
  props,
}: {
  hover: DonutHover;
  props: ProtoDonutChartProps;
}) => (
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
);

/**
 * Rosca em SVG dos painéis (`terrBody` do protótipo) no layout "abaixo": uma
 * fatia por parte, com o percentual sobre o traço, um número no furo e a
 * legenda embaixo. Passe o mouse numa fatia para ver o valor.
 *
 * @example <ProtoDonutChart label="Residência" slices={[{ label: "Em território", value: 89_395, color: "#AA2C51", textColor: "#fff" }]} centerValue="89.395" centerCaption="em território" valueLabel="Pessoas" formatValue={formatPessoas} />
 */
const BelowDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const arcs = buildDonutArcs(props.slices);
  const height = DONUT_SIZE + 8 + arcs.length * LEGEND_ROW;

  return (
    <div className="flex justify-center py-2">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${DONUT_SIZE} ${height}`}
        role="img"
        aria-label={donutAriaLabel(props)}
        fontFamily={PROTO_CHART_FONT}
        className="h-auto w-[min(100%,320px)] [font-variant-numeric:tabular-nums]"
      >
        <DonutArcs arcs={arcs} onHover={setHover} />
        <DonutCenter
          x={DONUT_CENTER}
          y={DONUT_CENTER}
          value={props.centerValue}
          caption={props.centerCaption}
          valueSize={24}
          valueWeight={600}
          captionSize={13}
          captionOffset={20}
        />
        <DonutLegend arcs={arcs} />
      </svg>
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};

// Bolinha, nome (até 2 linhas) e percentual com uma casa, alinhado à direita.
const DonutSideRow = ({
  arc,
  row,
  legend,
}: {
  arc: DonutArc;
  row: DonutLegendRow;
  legend: DonutLegendBox;
}) => (
  <g>
    <circle cx={legend.x + 5} cy={row.y + 8} r={5} fill={arc.color} />
    {row.lines.map((line, index) => (
      <text
        key={index}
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
      {sharePercent(arc, 1)}
    </text>
  </g>
);

const DonutSideLegend = ({
  arcs,
  legend,
}: {
  arcs: DonutArc[];
  legend: DonutLegendBox;
}) => (
  <>
    {arcs.map((arc, index) => (
      <DonutSideRow
        key={arc.label}
        arc={arc}
        row={legend.rows[index]}
        legend={legend}
      />
    ))}
  </>
);

// O traço é desenhado na geometria 280 e escalado para o box; o furo fica fora
// do grupo escalado, para o texto manter o tamanho em px.
const DonutSideSvg = ({
  arcs,
  layout,
  props,
  svgRef,
  onHover,
}: {
  arcs: DonutArc[];
  layout: DonutSideLayout;
  props: ProtoDonutChartProps;
  svgRef?: Ref<SVGSVGElement>;
  onHover: (hover: DonutHover | null) => void;
}) => {
  const box = layout.donut;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      role="img"
      aria-label={donutAriaLabel(props)}
      fontFamily={PROTO_CHART_FONT}
      className="block h-auto w-full [font-variant-numeric:tabular-nums]"
    >
      <g
        transform={`translate(${box.x - box.inset} ${box.y - box.inset}) scale(${box.scale})`}
      >
        <DonutArcs arcs={arcs} onHover={onHover} withLabels={false} />
      </g>
      <DonutCenter
        x={box.x + box.size / 2}
        y={box.y + box.size / 2 + 4}
        value={props.centerValue}
        caption={props.centerCaption}
        valueSize={26}
        valueWeight={700}
        captionSize={12}
        captionOffset={20}
      />
      <DonutSideLegend arcs={arcs} legend={layout.legend} />
    </svg>
  );
};

// A largura vem do DOM: sem ela não há geometria, então o SVG só nasce depois
// da primeira medida (mesmo padrão dos outros gráficos).
const LateralDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref, width } = useElementWidth();
  const arcs = buildDonutArcs(props.slices);
  const layout =
    width > 0
      ? buildDonutSideLayout({ width, labels: arcs.map((arc) => arc.label) })
      : null;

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

/**
 * Rosca dos painéis do protótipo. `layout="lateral"` põe a legenda ao lado
 * (embaixo no celular) e tira o percentual do traço; o padrão é o "abaixo".
 *
 * @example <ProtoDonutChart label="Cisternas" slices={SLICES} centerValue="1,3 mi" centerCaption="cisternas" valueLabel="Cisternas" formatValue={formatPessoas} layout="lateral" />
 */
export const ProtoDonutChart = (props: ProtoDonutChartProps) =>
  props.layout === "lateral" ? (
    <LateralDonutChart {...props} />
  ) : (
    <BelowDonutChart {...props} />
  );
