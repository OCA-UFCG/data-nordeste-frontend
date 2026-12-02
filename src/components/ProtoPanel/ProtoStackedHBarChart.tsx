"use client";

import { type Ref, useState } from "react";
import {
  type HBarLabelWidth,
  HBAR_NARROW_WIDTH,
} from "@/components/ProtoPanel/ProtoHBarChart";
import {
  ProtoTooltip,
  type TooltipAt,
  type TooltipRow,
} from "@/components/ProtoPanel/ProtoTooltip";
import {
  ProtoSeriesLegend,
  useHiddenSeries,
} from "@/components/ProtoPanel/ProtoSeriesLegend";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import { fitHBarLabel } from "@/features/panels/hbarChart";
import {
  buildStackedHBarGeometry,
  type StackedHBarChartGeometry,
  type StackedHBarGeometry,
  type StackedHBarRow,
  type StackedHBarSeries,
} from "@/features/panels/stackedHBarChart";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#292829";
const TICK_INK = "#595557";
const AXIS_LINE = "#dcdbdc";

const LABEL_WIDTH = { wide: 128, narrow: 104 } as const;

export type ProtoStackedHBarChartProps = {
  label: string;
  rows: readonly StackedHBarRow[];
  series: readonly StackedHBarSeries[];
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;

  // Largura da coluna dos nomes; padrão: 128 e 104 px no celular.
  labelWidth?: HBarLabelWidth;

  // Cada linha no trilho inteiro, eixo de 0 a 100% (`StackedHBarChartInput`);
  // o tooltip não soma as séries (o total de partes não quer dizer nada).
  normalize?: boolean;

  // Texto dentro de cada trecho que cabe (o "62,25%" da fatia de mercado),
  // na cor `ink` da série; sem ele, os trechos vão sem texto.
  segmentLabel?: (value: number) => string;
  svgRef?: Ref<SVGSVGElement>;
};

// Menor trecho com texto: cabe "62,25%" a 10 px com folga.
const MIN_LABELED_WIDTH = 38;

// `index` aponta a linha em `props.rows`: o total do tooltip vem dela, não da
// geometria, que só tem as séries visíveis.
type StackedHover = { row: StackedHBarGeometry; index: number } & TooltipAt;

const pickLabelWidth = (
  width: number,
  widths: HBarLabelWidth = LABEL_WIDTH,
): number => (width < HBAR_NARROW_WIDTH ? widths.narrow : widths.wide);

// Série sem segmento (valor zero) aparece no tooltip com 0, não some.
const seriesValue = (row: StackedHBarGeometry, key: string): number =>
  row.segments.find((segment) => segment.key === key)?.value ?? 0;

// WARNING: soma TODAS as séries, inclusive as escondidas na legenda. O total
// do tooltip é o total da linha; somar só as visíveis mostraria um número
// que não bate com os valores da própria linha.
const fullRowTotal = (
  row: StackedHBarRow,
  series: readonly StackedHBarSeries[],
): number =>
  series.reduce((sum, item) => {
    const value = row.values[item.key];

    return Number.isFinite(value) ? sum + value : sum;
  }, 0);

/**
 * Linhas do tooltip: uma por série e o total. A linha do total usa cor
 * transparente, porque não é uma série e não tem bolinha.
 *
 * @example stackedTooltipRows(row, series, formatPessoas)
 */
const stackedTooltipRows = (
  row: StackedHBarGeometry,
  series: readonly StackedHBarSeries[],
  total: number | null,
  formatValue: (value: number) => string,
): TooltipRow[] => [
  ...series.map((item) => ({
    color: item.color,
    label: item.label,
    value: formatValue(seriesValue(row, item.key)),
  })),
  ...(total === null
    ? []
    : [{ color: "transparent", label: "Total", value: formatValue(total) }]),
];

const SegmentLabels = ({
  row,
  series,
  format,
}: {
  row: StackedHBarGeometry;
  series: readonly StackedHBarSeries[];
  format?: (value: number) => string;
}) =>
  format
    ? row.segments
        .filter((segment) => segment.width >= MIN_LABELED_WIDTH)
        .map((segment) => (
          <text
            key={`label-${segment.key}`}
            x={segment.x + segment.width / 2}
            y={row.centerY + 3.5}
            textAnchor="middle"
            fontSize={10}
            fontWeight={600}
            pointerEvents="none"
            fill={
              series.find((item) => item.key === segment.key)?.ink ?? "#ffffff"
            }
          >
            {format(segment.value)}
          </text>
        ))
    : null;

const StackedRows = ({
  rows,
  series,
  labelWidth,
  segmentLabel,
  onHover,
}: {
  rows: StackedHBarGeometry[];
  series: readonly StackedHBarSeries[];
  labelWidth: number;
  segmentLabel?: (value: number) => string;
  onHover: (hover: StackedHover | null) => void;
}) => (
  <>
    {rows.map((row, index) => (
      <g
        key={`${index}-${row.label}`}
        onPointerEnter={(event) =>
          onHover({ row, index, x: event.clientX, y: event.clientY })
        }
        onPointerMove={(event) =>
          onHover({ row, index, x: event.clientX, y: event.clientY })
        }
        onPointerLeave={() => onHover(null)}
      >
        <text
          x={labelWidth}
          y={row.centerY + 4}
          textAnchor="end"
          fontSize={11}
          fill={INK}
        >
          {fitHBarLabel(row.label, labelWidth)}
        </text>
        {row.segments.map((segment) => (
          <rect
            key={segment.key}
            x={segment.x}
            y={row.y}
            width={segment.width}
            height={row.barHeight}
            fill={segment.color}
          />
        ))}
        <SegmentLabels row={row} series={series} format={segmentLabel} />
      </g>
    ))}
  </>
);

const StackedAxis = ({
  axis,
  formatTick,
}: {
  axis: StackedHBarChartGeometry["axis"];
  formatTick: (value: number) => string;
}) => (
  <>
    <line
      x1={axis.x1}
      x2={axis.x2}
      y1={axis.y}
      y2={axis.y}
      stroke={AXIS_LINE}
      strokeWidth={1}
    />
    {axis.ticks.map((tick) => (
      <text
        key={tick.value}
        x={tick.x}
        y={axis.y + 16}
        textAnchor="middle"
        fontSize={11}
        fill={TICK_INK}
      >
        {formatTick(tick.value)}
      </text>
    ))}
  </>
);

/**
 * Barras horizontais empilhadas dos painéis: uma linha por item (ex.: um
 * município), cada barra dividida nas séries na ordem dada, com eixo a partir
 * de zero, legenda abaixo e tooltip com os valores e o total. O `svgRef` vai
 * para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoStackedHBarChart label="Acesso à água por município" rows={[{ label: "Juazeiro", values: { agua: 1200, poco: 800 } }]} series={[{ key: "agua", label: "Com água", color: "#943D0C" }, { key: "poco", label: "Poço", color: "#FFD65A" }]} formatValue={formatPessoas} formatTick={formatNumberAxis} />
 */
export const ProtoStackedHBarChart = ({
  svgRef,
  ...props
}: ProtoStackedHBarChartProps) => {
  const { ref, width } = useElementWidth();
  const [hover, setHover] = useState<StackedHover | null>(null);
  const { hidden, toggle } = useHiddenSeries<string>();
  const visible = props.series.filter((item) => !hidden.has(item.key));
  const labelWidth = pickLabelWidth(width, props.labelWidth);
  const geometry = width
    ? buildStackedHBarGeometry({
        width,
        labelWidth,
        rows: props.rows,
        series: visible,
        normalize: props.normalize,
      })
    : null;

  return (
    <div className="flex min-w-0 flex-col">
      <div ref={ref} className="relative min-w-0">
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
            <StackedRows
              rows={geometry.rows}
              series={visible}
              labelWidth={labelWidth}
              segmentLabel={props.segmentLabel}
              onHover={setHover}
            />
            {/* Normalizada, o eixo de 0 a 100% mediria a fração da barra, não
                o valor escrito nos trechos: fica de fora. */}
            {props.normalize ? null : (
              <StackedAxis axis={geometry.axis} formatTick={props.formatTick} />
            )}
          </svg>
        ) : null}
        {hover ? (
          <ProtoTooltip
            at={hover}
            title={hover.row.label}
            rows={stackedTooltipRows(
              hover.row,
              visible,
              props.normalize
                ? null
                : fullRowTotal(props.rows[hover.index], props.series),
              props.formatValue,
            )}
          />
        ) : null}
      </div>
      <ProtoSeriesLegend
        series={props.series}
        hidden={hidden}
        onToggle={toggle}
      />
    </div>
  );
};
