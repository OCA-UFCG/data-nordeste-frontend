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
  type LineValues,
} from "@/features/panels/lineChart";

// Medidas do protótipo (`.ru-dot` de 9 px, linha de 2,5 px). A área de toque
// do marcador é maior que ele (o `::after` de -7 px do protótipo).
const MARKER_RADIUS = 4.5;
const HIT_RADIUS = 11;
const LINE_WIDTH = 2.5;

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

  // Teto mínimo do eixo (`LineChartInput.minMax`).
  minMax?: number;
  height: number;
  svgRef?: Ref<SVGSVGElement>;
};

type LineHover = { point: LinePoint } & TooltipAt;

type MarkerProps = {
  point: LinePoint;
  color: string;
  name: string;
  onHover: (hover: LineHover | null) => void;
};

// O círculo transparente maior recebe ponteiro e foco; no foco ele ganha o
// contorno, que serve de anel de foco em volta do marcador.
const LineMarker = ({ point, color, name, onHover }: MarkerProps) => (
  <g>
    <circle
      cx={point.x}
      cy={point.y}
      r={MARKER_RADIUS}
      fill={color}
      stroke={MARKER_RING}
      strokeWidth={1.5}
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

const LinePlot = ({
  geometry,
  props,
  onHover,
}: {
  geometry: LineChartGeometry;
  props: ProtoLineChartProps;
  onHover: (hover: LineHover | null) => void;
}) => (
  <>
    <ProtoChartAxis
      geometry={{ ...geometry, labels: geometry.categories }}
      formatTick={props.formatTick}
    />
    {geometry.paths.map((path) => (
      <path
        key={path.series}
        d={path.d}
        fill="none"
        stroke={props.series[path.series].color}
        strokeWidth={LINE_WIDTH}
        strokeLinecap="round"
      />
    ))}
    {geometry.points.map((point) => (
      <LineMarker
        key={`${point.series}-${point.category}`}
        point={point}
        color={props.series[point.series].color}
        name={markerName(props, point)}
        onHover={onHover}
      />
    ))}
  </>
);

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

  return (
    <ProtoTooltip
      at={hover}
      title={`${series.label} · ${category}`}
      rows={[
        {
          color: series.color,
          label: props.valueLabel,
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
