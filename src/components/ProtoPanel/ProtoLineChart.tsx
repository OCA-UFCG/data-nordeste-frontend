"use client";

import { type Ref, useState } from "react";
import { ProtoChartAxis } from "@/components/ProtoPanel/ProtoChartAxis";
import {
  ProtoSeriesLegend,
  useSeriesVisibility,
  type ProtoLegendSeries,
} from "@/components/ProtoPanel/ProtoSeriesLegend";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildLineGeometry,
  type LineChartGeometry,
  type LinePoint,
  LINE_NARROW_WIDTH,
  type LineTimeAxis,
  type LineValues,
} from "@/features/panels/lineChart";

// Medidas do protótipo (`.ru-dot` de 9 px, linha de 2,5 px). A área de toque
// do marcador é maior que ele (o `::after` de -7 px do protótipo).
const MARKER_RADIUS = 4.5;
const HIT_RADIUS = 11;
const LINE_WIDTH = 2.5;
const DOT_LINE_WIDTH = 2;

// Literal: a imagem baixada não enxerga as variáveis CSS do painel.
const MARKER_RING = "#ffffff";

// `values`: um valor por categoria, na ordem de `categories`; null = sem dado.
export type ProtoLineSeries = ProtoLegendSeries<string> & {
  values: LineValues;
};

export type ProtoLineChartProps = {
  categories: readonly string[];

  // Nome do gráfico para leitores de tela (o título do card).
  label: string;

  // Com mais de uma, a legenda aparece e esconde séries.
  series: readonly ProtoLineSeries[];

  // Rótulo do número no tooltip ("Em situação de rua").
  valueLabel: string;
  formatValue: (value: number) => string;
  formatTick: (value: number) => string;

  // Balão com a categoria no título e o nome da série na linha do número
  // ("Jul" / "Admissões 100"), no lugar de "série · categoria" e
  // `valueLabel` (feedback dos painéis, 12/2026, CAGED, itens 10 e 16). Sem
  // ele, o balão de sempre: os outros painéis não mudam.
  tooltipRowBySeries?: boolean;

  // Teto mínimo do eixo (`LineChartInput.minMax`).
  minMax?: number;

  // Eixo x proporcional ao tempo, com retas e só as marcas pedidas
  // (`LineChartInput.timeAxis`). Sem ele, uma categoria por vão igual.
  timeAxis?: LineTimeAxis;

  // Pontos cheios e pequenos na cor da série, sem o anel branco, e linha
  // mais fina (Figma das Unidades de Conservação, com um ponto por ano).
  dotMarkers?: boolean;

  // Valor escrito acima do último ponto da primeira série ("25,06 Mi").
  formatLastLabel?: (value: number) => string;

  // Pinta a área sob cada curva na cor da série, mais clara (a série mensal
  // da exportação).
  area?: boolean;

  // Número escrito acima de cada marcador (vai na imagem baixada); sem ele,
  // o valor só aparece no tooltip.
  formatPointLabel?: (value: number) => string;
  height: number;
  svgRef?: Ref<SVGSVGElement>;
};

type LineHover = { point: LinePoint } & TooltipAt;

type MarkerLook = { radius: number; ring: boolean };

const RING_MARKER: MarkerLook = { radius: MARKER_RADIUS, ring: true };

// Pontos cheios (`dotMarkers`): 3,5 px no largo e 2,2 px no celular, como os
// `<circle>` do acumulado do protótipo.
const dotMarker = (narrow: boolean): MarkerLook => ({
  radius: narrow ? 2.2 : 3.5,
  ring: false,
});

type MarkerProps = {
  point: LinePoint;
  color: string;
  name: string;
  look: MarkerLook;
  onHover: (hover: LineHover | null) => void;
};

// O círculo transparente maior recebe ponteiro e foco; no foco ele ganha o
// contorno, que serve de anel de foco em volta do marcador.
const LineMarker = ({ point, color, name, look, onHover }: MarkerProps) => (
  <g>
    <circle
      cx={point.x}
      cy={point.y}
      r={look.radius}
      fill={color}
      stroke={look.ring ? MARKER_RING : undefined}
      strokeWidth={look.ring ? 1.5 : undefined}
    />
    <circle
      cx={point.x}
      cy={point.y}
      r={HIT_RADIUS}
      fill="transparent"
      tabIndex={0}
      role="img"
      aria-label={name}
      className="cursor-pointer outline-none focus-visible:stroke-[#1b1a1c] focus-visible:[stroke-width:2px]"
      onPointerEnter={(event) =>
        onHover({ point, x: event.clientX, y: event.clientY })
      }
      onPointerMove={(event) =>
        onHover({ point, x: event.clientX, y: event.clientY })
      }
      onPointerLeave={() => onHover(null)}
      onFocus={(event) =>
        onHover({ point, ...tooltipAtElement(event.currentTarget) })
      }
      onBlur={() => onHover(null)}
    />
  </g>
);

const markerName = (props: ProtoLineChartProps, point: LinePoint): string =>
  `${props.series[point.series].label} · ${props.categories[point.category]}: ${props.formatValue(point.value)}`;

// O último ponto da primeira série visível, para o `formatLastLabel`.
const LastLabel = ({
  geometry,
  props,
  narrow,
}: {
  geometry: LineChartGeometry;
  props: ProtoLineChartProps;
  narrow: boolean;
}) => {
  const last = geometry.points
    .filter((point) => point.series === geometry.points[0]?.series)
    .at(-1);

  if (!last || !props.formatLastLabel) return null;

  return (
    <text
      x={last.x + 4}
      y={last.y - 9}
      textAnchor="end"
      fontSize={narrow ? 10.5 : 12}
      fontWeight={600}
      fill="#1b1a1c"
    >
      {props.formatLastLabel(last.value)}
    </text>
  );
};

// Opacidade da área sob a curva: o laranja da linha vira o pêssego do Figma.
const AREA_OPACITY = 0.4;

// Literal: a imagem baixada não enxerga as variáveis CSS do painel.
const POINT_LABEL_INK = "#1b1a1c";

const PointLabels = ({
  points,
  format,
}: {
  points: readonly LinePoint[];
  format: (value: number) => string;
}) =>
  points.map((point) => (
    <text
      key={`label-${point.series}-${point.category}`}
      x={point.x}
      y={point.y - 9}
      textAnchor="middle"
      fontSize={11}
      fontWeight={600}
      fill={POINT_LABEL_INK}
      stroke="#ffffff"
      strokeWidth={3}
      strokeLinejoin="round"
      paintOrder="stroke"
      pointerEvents="none"
    >
      {format(point.value)}
    </text>
  ));

const LineAreas = ({
  geometry,
  props,
}: {
  geometry: LineChartGeometry;
  props: ProtoLineChartProps;
}) =>
  props.area
    ? geometry.areas.map((area) => (
        <path
          key={`area-${area.series}`}
          d={area.d}
          fill={props.series[area.series].color}
          fillOpacity={AREA_OPACITY}
          stroke="none"
        />
      ))
    : null;

const LinePlot = ({
  geometry,
  props,
  onHover,
}: {
  geometry: LineChartGeometry;
  props: ProtoLineChartProps;
  onHover: (hover: LineHover | null) => void;
}) => {
  const narrow = geometry.width < LINE_NARROW_WIDTH;
  const look = props.dotMarkers ? dotMarker(narrow) : RING_MARKER;

  return (
    <>
      <ProtoChartAxis
        geometry={{ ...geometry, labels: geometry.categories }}
        formatTick={props.formatTick}
      />
      <LineAreas geometry={geometry} props={props} />
      {geometry.paths.map((path) => (
        <path
          key={path.series}
          d={path.d}
          fill="none"
          stroke={props.series[path.series].color}
          strokeWidth={props.dotMarkers ? DOT_LINE_WIDTH : LINE_WIDTH}
          strokeLinecap="round"
        />
      ))}
      {geometry.points.map((point) => (
        <LineMarker
          key={`${point.series}-${point.category}`}
          point={point}
          color={props.series[point.series].color}
          name={markerName(props, point)}
          look={look}
          onHover={onHover}
        />
      ))}
      {props.formatPointLabel ? (
        <PointLabels points={geometry.points} format={props.formatPointLabel} />
      ) : null}
      <LastLabel geometry={geometry} props={props} narrow={narrow} />
    </>
  );
};

// O tooltip guarda o ponto, não só os índices: se as séries mudam com ele
// aberto (outro território), os índices antigos podem não existir mais.
const LineTooltip = ({
  hover,
  props,
}: {
  hover: LineHover;
  props: ProtoLineChartProps;
}) => {
  const series = props.series[hover.point.series];
  const category = props.categories[hover.point.category];

  if (!series || category === undefined) return null;
  const bySeries = props.tooltipRowBySeries ?? false;

  return (
    <ProtoTooltip
      at={hover}
      title={bySeries ? category : `${series.label} · ${category}`}
      rows={[
        {
          color: series.color,
          label: bySeries ? series.label : props.valueLabel,
          value: props.formatValue(hover.point.value),
        },
      ]}
    />
  );
};

/**
 * Gráfico de linhas em SVG dos painéis, várias séries por categoria (anos),
 * com eixo a partir de zero, curvas suaves (`ruPath` do protótipo) entre
 * anos seguidos com dado, um marcador focável em cada valor e legenda que
 * esconde séries. Ano isolado (vizinhos sem dado) fica só com o marcador. O
 * `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoLineChart label="Crianças, PCDs e idosos" categories={["2022", "2023"]} series={[{ key: "pcd", label: "PCDs", color: "#E5333F", values: [515, 782] }]} valueLabel="Em situação de rua" formatValue={formatPessoas} formatTick={formatNumberAxis} height={240} />
 */
export const ProtoLineChart = ({ svgRef, ...props }: ProtoLineChartProps) => {
  const { ref, width } = useElementWidth();
  const [hover, setHover] = useState<LineHover | null>(null);
  const legend = useSeriesVisibility(props.series);
  const geometry = width
    ? buildLineGeometry({
        width,
        height: props.height,
        categories: props.categories,
        series: props.series.map((item) => item.values),
        visible: legend.visible,
        minMax: props.minMax,
        timeAxis: props.timeAxis,
      })
    : null;

  // Esconder a série do marcador focado o desmonta sem `blur`: o tooltip
  // fecharia preso a um ponto que sumiu.
  const toggle = (key: string) => {
    setHover(null);
    legend.toggle(key);
  };

  return (
    <div className="flex min-w-0 flex-col">
      {props.series.length > 1 ? (
        <ProtoSeriesLegend
          series={props.series}
          hidden={legend.hidden}
          onToggle={toggle}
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
            <LinePlot geometry={geometry} props={props} onHover={setHover} />
          </svg>
        ) : null}
        {hover ? <LineTooltip hover={hover} props={props} /> : null}
      </div>
    </div>
  );
};
