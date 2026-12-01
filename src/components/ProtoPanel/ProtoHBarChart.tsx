"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildHBarGeometry,
  fitHBarLabel,
  type HBarGeometry,
  type HBarRow,
} from "@/features/panels/hbarChart";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const REFERENCE = "#49454a";

// Coluna dos nomes: o protótipo encurta os rótulos no celular.
const LABEL_WIDTH = { wide: 132, narrow: 104 } as const;
export const HBAR_NARROW_WIDTH = 520;

export type HBarLabelWidth = { wide: number; narrow: number };

export type ProtoHBarChartProps = {
  label: string;
  rows: readonly HBarRow[];

  // Rótulo de cada linha no tooltip e no eixo ("Municípios com 2 mil a 5 mil
  // habitantes"); sem ele, o `label` da linha.
  describeRow?: (row: HBarRow) => string;
  valueLabel: string;
  formatValue: (value: number) => string;

  // Largura da coluna dos nomes, larga e no celular; nome mais longo ganha
  // "…" e aparece inteiro no tooltip. Padrão: 132 e 104 px.
  labelWidth?: HBarLabelWidth;

  // Linha tracejada e a frase dela abaixo do gráfico (vai na imagem baixada).
  reference?: { value: number; caption: string };
  svgRef?: Ref<SVGSVGElement>;
};

type HBarHover = { row: HBarGeometry } & TooltipAt;

const HBarRows = ({
  rows,
  labelWidth,
  formatValue,
  onHover,
}: {
  rows: HBarGeometry[];
  labelWidth: number;
  formatValue: (value: number) => string;
  onHover: (hover: HBarHover | null) => void;
}) => (
  <>
    {rows.map((row) => (
      <g
        key={row.label}
        onPointerEnter={(event) =>
          onHover({ row, x: event.clientX, y: event.clientY })
        }
        onPointerMove={(event) =>
          onHover({ row, x: event.clientX, y: event.clientY })
        }
        onPointerLeave={() => onHover(null)}
      >
        <text
          x={row.labelX}
          y={row.centerY + 4}
          textAnchor="end"
          fontSize={12}
          fill={INK}
        >
          {fitHBarLabel(row.label, labelWidth)}
        </text>
        <rect
          x={row.barX}
          y={row.y}
          width={Math.max(1, row.barWidth)}
          height={row.barHeight}
          rx={2}
          fill={row.color}
        />
        <text
          x={row.valueX}
          y={row.centerY + 4}
          fontSize={12}
          fontWeight={600}
          fill={INK}
        >
          {formatValue(row.value)}
        </text>
      </g>
    ))}
  </>
);

// A frase da referência fica abaixo das barras, dentro do SVG.
const CAPTION_ROOM = 28;

const ReferenceLine = ({
  x,
  height,
  width,
  caption,
}: {
  x: number;
  height: number;
  width: number;
  caption: string;
}) => (
  <>
    <line
      x1={x}
      x2={x}
      y1={0}
      y2={height}
      stroke={REFERENCE}
      strokeWidth={1.5}
      strokeDasharray="4 3"
    />
    <text
      x={width / 2}
      y={height + 20}
      textAnchor="middle"
      fontSize={12}
      fill={REFERENCE}
    >
      {caption}
    </text>
  </>
);

/**
 * Barras horizontais em SVG dos painéis, com cor por barra, o valor depois de
 * cada uma e uma linha de referência opcional (ex.: a média nacional). O
 * `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoHBarChart label="Taxa por porte" rows={[{ label: "Mais de 500 mil", value: 5.6, color: "#FFD65A" }]} valueLabel="Taxa de analfabetismo" formatValue={formatPercent} reference={{ value: 7, caption: "Taxa média nacional: 7%" }} />
 */
export const ProtoHBarChart = ({ svgRef, ...props }: ProtoHBarChartProps) => {
  const { ref, width } = useElementWidth();
  const [hover, setHover] = useState<HBarHover | null>(null);
  const widths = props.labelWidth ?? LABEL_WIDTH;
  const labelWidth = width < HBAR_NARROW_WIDTH ? widths.narrow : widths.wide;
  const geometry = width
    ? buildHBarGeometry({
        width,
        labelWidth,
        rows: props.rows,
        reference: props.reference?.value,
      })
    : null;
  const captionRoom = props.reference ? CAPTION_ROOM : 0;

  return (
    <div ref={ref} className="relative min-w-0">
      {geometry ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${geometry.width} ${geometry.height + captionRoom}`}
          height={geometry.height + captionRoom}
          role="group"
          aria-label={props.label}
          fontFamily={PROTO_CHART_FONT}
          className="block w-full overflow-visible [font-variant-numeric:tabular-nums]"
        >
          <HBarRows
            rows={geometry.rows}
            labelWidth={labelWidth}
            formatValue={props.formatValue}
            onHover={setHover}
          />
          {geometry.reference && props.reference ? (
            <ReferenceLine
              x={geometry.reference.x}
              height={geometry.height}
              width={geometry.width}
              caption={props.reference.caption}
            />
          ) : null}
        </svg>
      ) : null}
      {hover ? (
        <ProtoTooltip
          at={hover}
          title={props.describeRow?.(hover.row) ?? hover.row.label}
          rows={[
            {
              color: hover.row.color,
              label: props.valueLabel,
              value: props.formatValue(hover.row.value),
            },
          ]}
        />
      ) : null}
    </div>
  );
};
