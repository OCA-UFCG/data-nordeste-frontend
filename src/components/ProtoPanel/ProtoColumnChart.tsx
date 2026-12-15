"use client";

import { type Ref, useState } from "react";
import {
  PROTO_CHART_INK,
  ProtoChartAxis,
} from "@/components/ProtoPanel/ProtoChartAxis";
import {
  ProtoSeriesLegend,
  useSeriesVisibility,
  type ProtoLegendSeries,
} from "@/components/ProtoPanel/ProtoSeriesLegend";
import {
  ProtoTooltip,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { selectableMarkProps } from "@/components/ProtoPanel/selectableMark";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildColumnGeometry,
  columnLabelFits,
  GROUPED_COLUMN_LABEL,
  resolveColumnLook,
  type ColumnChartGeometry,
  type ColumnChartLook,
  type ColumnGroup,
  type ColumnLookBase,
  type ColumnRect,
} from "@/features/panels/columnChart";

// Rótulo do valor da série única: maior, a coluna tem o vão só para si.
const SINGLE_COLUMN_LABEL = { size: 13, weight: 600 } as const;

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

  // Balão com a categoria no título e o nome da série na linha do número
  // ("Jul" / "Admissões 100"), no lugar de "série · categoria" e
  // `valueLabel` (feedback dos painéis, 12/2026, CAGED, itens 10 e 16). Sem
  // ele, o balão de sempre: os outros painéis não mudam.
  tooltipRowBySeries?: boolean;

  // O valor escrito acima de cada coluna, como no protótipo, com
  // `formatLabel` (ex.: "6,1 Mi"); sem ele, `formatValue`. Com várias séries,
  // o rótulo é menor e some da coluna estreita demais para ele (fica no
  // tooltip).
  showValues?: boolean;
  formatLabel?: (value: number) => string;

  // Linhas de grade em cada marca do eixo; `false` deixa só a linha de zero
  // (o protótipo do Cisternas), mantendo os rótulos do eixo.
  showGrid?: boolean;

  // Onde fica a legenda das séries (só com mais de uma). Sem ela, em cima e
  // à esquerda, como no Analfabetismo; "bottom" a põe embaixo e centralizada,
  // como no Figma do Nível de Instrução.
  legendPosition?: "top" | "bottom";
  minMax?: number;
  height: number;

  // Estica o gráfico até a altura do card, quando a grade o faz mais alto que
  // `height` (o card ao lado de um mapa); `height` vira o piso. No celular,
  // sem vizinho mais alto, fica em `height`.
  fill?: boolean;
  svgRef?: Ref<SVGSVGElement>;
  look?: ColumnChartLook;

  // Clicar (ou Enter) numa coluna escolhe o grupo dela: o detalhamento do
  // setor no CAGED. Sem ele, as colunas não são botões.
  onSelectGroup?: (index: number) => void;
  describeSelect?: (group: ColumnGroup) => string;
};

// `look`: opções de legibilidade de um gráfico com muitas colunas, com
// `narrow` para o celular. Sem `look`, o desenho de sempre: os outros painéis
// não mudam.
const NO_LOOK: ColumnChartLook = {};

// Com `fill`, a caixa cresce (flex-1) e o SVG fica fora do fluxo (`absolute`)
// para não segurar a altura que a própria caixa mede, como no Perfil e na
// Aridez.
const FILL_CLASSES = { grow: "flex-1", svg: "absolute inset-x-0 top-0" };
const FIXED_CLASSES = { grow: "", svg: "" };

type ColumnHover = { column: ColumnRect } & TooltipAt;

const ColumnValue = ({
  column,
  text,
  grouped,
  fontSize,
}: {
  column: ColumnRect;
  text: string;
  grouped: boolean;
  fontSize?: number;
}) => {
  if (grouped && !columnLabelFits(text, column.width)) return null;
  const font = grouped ? GROUPED_COLUMN_LABEL : SINGLE_COLUMN_LABEL;

  // Coluna negativa: o valor vai abaixo dela, longe da linha do zero.
  const y = column.negative
    ? column.y + column.height + 14
    : column.y - (grouped ? 5 : 7);

  return (
    <text
      x={column.x + column.width / 2}
      y={y}
      textAnchor="middle"
      fontSize={fontSize ?? font.size}
      fontWeight={font.weight}
      fill={PROTO_CHART_INK}
    >
      {text}
    </text>
  );
};

// A cor da coluna: a do grupo, quando ele tem uma; senão, a da série.
const columnColor = (
  column: ColumnRect,
  groups: readonly ColumnGroup[],
  series: ProtoColumnChartProps["series"],
) => groups[column.group]?.color ?? series[column.series].color;

const tooltipTitle = (column: ColumnRect, props: ProtoColumnChartProps) => {
  const { groups, series } = props;
  const group = groups[column.group];
  const title =
    series.length > 1 && !props.tooltipRowBySeries
      ? `${series[column.series].label} · ${group.label}`
      : group.label;

  return group.hint ? `${title} · ${group.hint}` : title;
};

// Coluna clicável só quando o gráfico tem `onSelectGroup`.
const columnSelect = (column: ColumnRect, select: ColumnSelect | undefined) =>
  selectableMarkProps(
    select?.describe(column.group) ?? "",
    select ? () => select.onSelect(column.group) : undefined,
  );

type ColumnSelect = {
  onSelect: (index: number) => void;
  describe: (index: number) => string;
};

const Columns = ({
  geometry,
  colorOf,
  grouped,
  showValues,
  formatValue,
  onHover,
  look,
  select,
}: {
  geometry: ColumnChartGeometry;
  colorOf: (column: ColumnRect) => string;

  // Mais de uma série: o rótulo menor, que some da coluna estreita.
  grouped: boolean;
  showValues: boolean;
  formatValue: (value: number) => string;
  onHover: (hover: ColumnHover | null) => void;
  look: ColumnLookBase;
  select?: ColumnSelect;
}) => (
  <>
    {geometry.columns.map((column) => (
      <g key={`${column.group}-${column.series}`}>
        <rect
          x={column.x}
          y={column.y}
          width={column.width}
          height={Math.max(1, column.height)}
          fill={colorOf(column)}
          {...columnSelect(column, select)}
          onPointerEnter={(event) =>
            onHover({ column, x: event.clientX, y: event.clientY })
          }
          onPointerMove={(event) =>
            onHover({ column, x: event.clientX, y: event.clientY })
          }
          onPointerLeave={() => onHover(null)}
        />
        {showValues ? (
          <ColumnValue
            column={column}
            text={formatValue(column.value)}
            grouped={grouped}
            fontSize={look.valueFontSize}
          />
        ) : null}
      </g>
    ))}
  </>
);

const columnSelectFor = ({
  onSelectGroup,
  describeSelect,
  groups,
}: ProtoColumnChartProps): ColumnSelect | undefined =>
  onSelectGroup
    ? {
        onSelect: onSelectGroup,
        describe: (index) =>
          describeSelect?.(groups[index]) ?? groups[index].label,
      }
    : undefined;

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
  const { ref, width, height: boxHeight } = useElementWidth();
  const [hover, setHover] = useState<ColumnHover | null>(null);
  const legend = useSeriesVisibility(props.series);
  const look = resolveColumnLook(props.look ?? NO_LOOK, width);
  const fit = props.fill ? FILL_CLASSES : FIXED_CLASSES;
  const geometry = width
    ? buildColumnGeometry({
        width,
        height: props.fill ? Math.max(props.height, boxHeight) : props.height,
        groups: props.groups,
        visible: legend.visible,
        minMax: props.minMax,
        hideValueAxis: look.hideValueAxis,
        groupShare: look.groupShare,
        plotPad: look.plotPad,
      })
    : null;
  const hovered = hover ? props.series[hover.column.series] : null;
  const select = columnSelectFor(props);
  const bottom = props.legendPosition === "bottom";
  const seriesLegend =
    props.series.length > 1 ? (
      <ProtoSeriesLegend
        series={props.series}
        hidden={legend.hidden}
        onToggle={legend.toggle}
        centered={bottom}
      />
    ) : null;

  return (
    <div className={`flex min-w-0 flex-col ${fit.grow}`}>
      {bottom ? null : seriesLegend}
      <div
        ref={ref}
        className={`relative ${fit.grow}`}
        style={{ minHeight: props.height }}
      >
        {geometry ? (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${geometry.width} ${geometry.height}`}
            height={geometry.height}
            role="group"
            aria-label={props.label}
            fontFamily={PROTO_CHART_FONT}
            className={`block w-full overflow-visible [font-variant-numeric:tabular-nums] ${fit.svg}`}
          >
            <ProtoChartAxis
              geometry={{ ...geometry, labels: geometry.groups }}
              formatTick={props.formatTick}
              showGrid={props.showGrid ?? true}
              hideTickLabels={look.hideValueAxis}
              labelFontSize={look.groupFontSize}
            />
            <Columns
              geometry={geometry}
              colorOf={(column) =>
                columnColor(column, props.groups, props.series)
              }
              grouped={props.series.length > 1}
              showValues={props.showValues ?? false}
              formatValue={props.formatLabel ?? props.formatValue}
              onHover={setHover}
              look={look}
              select={select}
            />
          </svg>
        ) : null}
        {hover && hovered ? (
          <ProtoTooltip
            at={hover}
            title={tooltipTitle(hover.column, props)}
            rows={[
              {
                color: columnColor(hover.column, props.groups, props.series),
                label: props.tooltipRowBySeries
                  ? hovered.label
                  : props.valueLabel,
                value: props.formatValue(hover.column.value),
              },
            ]}
          />
        ) : null}
      </div>
      {bottom && seriesLegend ? (
        <div className="mt-3">{seriesLegend}</div>
      ) : null}
    </div>
  );
};
