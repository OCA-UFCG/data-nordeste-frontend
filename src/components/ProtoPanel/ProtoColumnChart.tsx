"use client";

import { type Ref, useState } from "react";
import {
  ProtoSeriesLegend,
  useHiddenSeries,
  type ProtoLegendSeries,
} from "@/components/ProtoPanel/ProtoSeriesLegend";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildColumnGeometry,
  resolveColumnLook,
  type ColumnChartGeometry,
  type ColumnChartLook,
  type ColumnGroup,
  type ColumnLookBase,
  type ColumnRect,
} from "@/features/panels/columnChart";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const GRID = "#e6e3e4";
const BASELINE = "#bdbabc";
const INK = "#292829";
const MUTED = "#595557";

export type ProtoColumnChartProps = {
  groups: readonly ColumnGroup[];

  // Nome do gráfico para leitores de tela (o título do card).
  label: string;

  // Uma série por valor de `groups[].values`; com mais de uma, a legenda
  // aparece e esconde séries.
  series: readonly ProtoLegendSeries<string>[];

  // Rótulo do número no tooltip ("Taxa de analfabetismo").
  valueLabel: string;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;

  // Série única: o valor escrito acima de cada coluna, como no protótipo,
  // com `formatLabel` (ex.: "6,1 mi"); sem ele, `formatValue`.
  showValues?: boolean;
  formatLabel?: (value: number) => string;

  // Linhas de grade em cada marca do eixo; `false` deixa só a linha de zero
  // (o protótipo do Cisternas), mantendo os rótulos do eixo.
  showGrid?: boolean;
  minMax?: number;
  height: number;
  svgRef?: Ref<SVGSVGElement>;
  look?: ColumnChartLook;
};

// `look`: opções de legibilidade de um gráfico com muitas colunas, com
// `narrow` para o celular. Sem `look`, o desenho de sempre: os outros painéis
// não mudam.
const NO_LOOK: ColumnChartLook = {};
const VALUE_FONT_SIZE = 13;
const GROUP_FONT_SIZE = 12;

type ColumnHover = { column: ColumnRect } & TooltipAt;

const ColumnAxis = ({
  geometry,
  formatTick,
  showGrid,
  look,
}: {
  geometry: ColumnChartGeometry;
  formatTick: (value: number) => string;
  showGrid: boolean;
  look: ColumnLookBase;
}) => (
  <>
    {geometry.ticks.map((tick) => (
      <g key={tick.value}>
        {showGrid || tick.value === 0 ? (
          <line
            x1={geometry.plot.x1}
            x2={geometry.plot.x2}
            y1={tick.y}
            y2={tick.y}
            stroke={tick.value === 0 ? BASELINE : GRID}
            strokeWidth={tick.value === 0 ? 1.5 : 1}
          />
        ) : null}
        {look.hideValueAxis ? null : (
          <text
            x={geometry.plot.x1 - 8}
            y={tick.y + 4}
            textAnchor="end"
            fontSize={11}
            fill={MUTED}
          >
            {formatTick(tick.value)}
          </text>
        )}
      </g>
    ))}
    {geometry.groups.map((group) => (
      <text
        key={group.label}
        x={group.x}
        y={geometry.base + 18}
        textAnchor="middle"
        fontSize={look.groupFontSize ?? GROUP_FONT_SIZE}
        fill={INK}
      >
        {group.label}
      </text>
    ))}
  </>
);

const Columns = ({
  geometry,
  colors,
  showValues,
  formatValue,
  onHover,
  look,
}: {
  geometry: ColumnChartGeometry;
  colors: readonly string[];
  showValues: boolean;
  formatValue: (value: number) => string;
  onHover: (hover: ColumnHover | null) => void;
  look: ColumnLookBase;
}) => (
  <>
    {geometry.columns.map((column) => (
      <g key={`${column.group}-${column.series}`}>
        <rect
          x={column.x}
          y={column.y}
          width={column.width}
          height={Math.max(1, column.height)}
          fill={colors[column.series]}
          onPointerEnter={(event) =>
            onHover({ column, x: event.clientX, y: event.clientY })
          }
          onPointerMove={(event) =>
            onHover({ column, x: event.clientX, y: event.clientY })
          }
          onPointerLeave={() => onHover(null)}
        />
        {showValues ? (
          <text
            x={column.x + column.width / 2}
            y={column.y - 7}
            textAnchor="middle"
            fontSize={look.valueFontSize ?? VALUE_FONT_SIZE}
            fontWeight={600}
            fill={INK}
          >
            {formatValue(column.value)}
          </text>
        ) : null}
      </g>
    ))}
  </>
);

const useColumnLegend = (series: ProtoColumnChartProps["series"]) => {
  const { hidden, toggle } = useHiddenSeries<string>();
  const visible = series.map((item) => !hidden.has(item.key));

  return { hidden, toggle, visible };
};

/**
 * Gráfico de colunas em SVG dos painéis, de série única (os censos) ou
 * agrupado (faixa etária × cor ou raça), com eixo a partir de zero, tooltip e
 * legenda que esconde séries. O `svgRef` vai para o "Baixar imagem" do card
 * (`useSvgChart`).
 *
 * @example <ProtoColumnChart label="Não alfabetizados" groups={[{ label: "2022", values: [6.1e6] }]} series={[{ key: "n", label: "Não alfabetizados", color: "#DD7402" }]} valueLabel="Pessoas" formatValue={formatPessoas} formatTick={formatNumberAxis} showValues height={240} />
 */
export const ProtoColumnChart = ({
  svgRef,
  ...props
}: ProtoColumnChartProps) => {
  const { ref, width } = useElementWidth();
  const [hover, setHover] = useState<ColumnHover | null>(null);
  const legend = useColumnLegend(props.series);
  const look = resolveColumnLook(props.look ?? NO_LOOK, width);
  const geometry = width
    ? buildColumnGeometry({
        width,
        height: props.height,
        groups: props.groups,
        visible: legend.visible,
        minMax: props.minMax,
        hideValueAxis: look.hideValueAxis,
      })
    : null;
  const hovered = hover ? props.series[hover.column.series] : null;

  return (
    <div className="flex min-w-0 flex-col">
      {props.series.length > 1 ? (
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
            <ColumnAxis
              geometry={geometry}
              formatTick={props.formatTick}
              showGrid={props.showGrid ?? true}
              look={look}
            />
            <Columns
              geometry={geometry}
              colors={props.series.map((item) => item.color)}
              showValues={props.showValues ?? false}
              formatValue={props.formatLabel ?? props.formatValue}
              onHover={setHover}
              look={look}
            />
          </svg>
        ) : null}
        {hover && hovered ? (
          <ProtoTooltip
            at={hover}
            title={
              props.series.length > 1
                ? `${hovered.label} · ${props.groups[hover.column.group].label}`
                : props.groups[hover.column.group].label
            }
            rows={[
              {
                color: hovered.color,
                label: props.valueLabel,
                value: props.formatValue(hover.column.value),
              },
            ]}
          />
        ) : null}
      </div>
    </div>
  );
};
