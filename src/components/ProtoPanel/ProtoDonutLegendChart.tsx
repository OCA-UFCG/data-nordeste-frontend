"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import {
  buildDonutGeometry,
  DONUT_STROKE,
  DONUT_VIEWBOX,
  type DonutArc,
} from "@/features/panels/donutChart";

export type ProtoDonutLegendSlice = {
  key: string;
  label: string;
  value: number;
  color: string;
};

// `label`: nome do gráfico para leitores de tela (o título do card).
export type ProtoDonutLegendChartProps = {
  label: string;

  // Fatias na ordem do desenho (a partir do topo, sentido horário) e da lista.
  // Total zero não desenha nada: quem chama mostra o aviso no lugar.
  slices: readonly ProtoDonutLegendSlice[];

  // Rótulo do número no tooltip ("Famílias").
  valueLabel: string;
  formatValue: (value: number) => string;

  // A fatia do total, de 0 a 100, já com o "%" ("87,56%").
  formatShare: (share: number) => string;
  svgRef?: Ref<SVGSVGElement>;
};

type DonutHover = { arc: DonutArc } & TooltipAt;

// "49.266 (87,56%)": o mesmo texto na lista e no tooltip.
const sliceAmount = (
  props: ProtoDonutLegendChartProps,
  arc: DonutArc,
): string =>
  `${props.formatValue(arc.value)} (${props.formatShare(arc.share)})`;

type DonutArcPathProps = {
  arc: DonutArc;
  slice: ProtoDonutLegendSlice;
  amount: string;
  onHover: (hover: DonutHover | null) => void;
};

const DonutArcPath = ({ arc, slice, amount, onHover }: DonutArcPathProps) =>
  arc.d ? (
    <path
      d={arc.d}
      fill="none"
      stroke={slice.color}
      strokeWidth={DONUT_STROKE}
      tabIndex={0}
      role="img"
      aria-label={`${slice.label}: ${amount}`}
      className="cursor-pointer outline-none focus-visible:opacity-80"
      onPointerEnter={(event) =>
        onHover({ arc, x: event.clientX, y: event.clientY })
      }
      onPointerMove={(event) =>
        onHover({ arc, x: event.clientX, y: event.clientY })
      }
      onPointerLeave={() => onHover(null)}
      onFocus={(event) =>
        onHover({ arc, ...tooltipAtElement(event.currentTarget) })
      }
      onBlur={() => onHover(null)}
    />
  ) : null;

// Legenda ao lado da rosca (`.ru-dn ul` do protótipo): nome e, embaixo, o
// valor com a fatia.
const DonutLegend = ({
  arcs,
  props,
}: {
  arcs: readonly DonutArc[];
  props: ProtoDonutLegendChartProps;
}) => (
  <ul className="m-0 flex list-none flex-col gap-3 p-0 text-xs">
    {arcs.map((arc) => (
      <li
        key={props.slices[arc.index].key}
        className="grid grid-cols-[10px_auto] items-center gap-x-2"
      >
        <i
          className="size-2.5 rounded-full"
          style={{ background: props.slices[arc.index].color }}
        />
        <span>{props.slices[arc.index].label}</span>
        <b className="col-start-2 text-sm font-semibold [font-variant-numeric:tabular-nums]">
          {sliceAmount(props, arc)}
        </b>
      </li>
    ))}
  </ul>
);

// O tooltip guarda o arco: se as fatias mudam com ele aberto, o índice
// antigo pode não existir mais.
const DonutTooltip = ({
  hover,
  props,
}: {
  hover: DonutHover;
  props: ProtoDonutLegendChartProps;
}) => {
  const slice = props.slices[hover.arc.index];

  if (!slice) return null;

  return (
    <ProtoTooltip
      at={hover}
      title={slice.label}
      rows={[
        {
          color: slice.color,
          label: props.valueLabel,
          value: sliceAmount(props, hover.arc),
        },
      ]}
    />
  );
};

/**
 * Rosca em SVG dos painéis (`ruRendaBody` do protótipo), com a legenda ao
 * lado ou, em card estreito, abaixo (a do `terrBody`, com número no furo e
 * legenda dentro do SVG, é a `ProtoDonutChart`); tooltip no ponteiro ou no foco de cada
 * arco. O `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoDonutLegendChart label="Famílias por faixa de renda" slices={[{ key: "pobreza", label: "Pobreza", value: 49266, color: "#76253C" }]} valueLabel="Famílias" formatValue={formatPessoas} formatShare={(share) => `${formatDecimal(share, 2)}%`} />
 */
export const ProtoDonutLegendChart = ({
  svgRef,
  ...props
}: ProtoDonutLegendChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));

  return (
    <div className="@container">
      <div className="flex flex-col items-center justify-center gap-4 py-2 @[480px]:flex-row @[480px]:gap-6">
        <svg
          ref={svgRef}
          viewBox={DONUT_VIEWBOX}
          width={180}
          height={180}
          role="group"
          aria-label={props.label}
          fontFamily={PROTO_CHART_FONT}
          className="flex-none"
        >
          {arcs.map((arc) => (
            <DonutArcPath
              key={props.slices[arc.index].key}
              arc={arc}
              slice={props.slices[arc.index]}
              amount={sliceAmount(props, arc)}
              onHover={setHover}
            />
          ))}
        </svg>
        <DonutLegend arcs={arcs} props={props} />
      </div>
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};
