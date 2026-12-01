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
  DONUT_CENTER,
  DONUT_RING_VIEWBOX,
  DONUT_SIZE,
  DONUT_STROKE,
  type DonutArc,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const MUTED = "#595557";

// Na variante "center" a legenda vai dentro do SVG, para a imagem baixada
// levá-la: uma linha por fatia abaixo da rosca.
const LEGEND_ROW = 22;

// `textColor`: o percentual sobre o traço na variante "center" (branco na
// fatia escura); sem ele, branco.
export type ProtoDonutSlice = {
  key: string;
  label: string;
  value: number;
  color: string;
  textColor?: string;
};

// `label`: nome do gráfico para leitores de tela (o título do card).
type ProtoDonutCommonProps = {
  label: string;

  // Fatias na ordem do desenho (a partir do topo, sentido horário) e da lista.
  // Total zero não desenha arco: quem chama mostra o aviso no lugar.
  slices: readonly ProtoDonutSlice[];

  // Rótulo do número no tooltip ("Famílias", "Pessoas").
  valueLabel: string;
  formatValue: (value: number) => string;

  // A fatia do total, de 0 a 100, já com o "%" ("87,56%").
  formatShare: (share: number) => string;
  svgRef?: Ref<SVGSVGElement>;
};

// "legend" (`ruRendaBody`): legenda em HTML ao lado da rosca, ou abaixo em
// card estreito, com valor e fatia. "center" (`terrBody`): percentual sobre
// cada arco, um número no furo e a legenda dentro do SVG, embaixo.
export type ProtoDonutChartProps = ProtoDonutCommonProps &
  (
    | { variant: "legend" }
    | { variant: "center"; centerValue: string; centerCaption: string }
  );

type DonutHover = { arc: DonutArc } & TooltipAt;

// "49.266 (87,56%)": o mesmo texto na lista, no tooltip e no leitor de tela.
const sliceAmount = (props: ProtoDonutCommonProps, arc: DonutArc): string =>
  `${props.formatValue(arc.value)} (${props.formatShare(arc.share)})`;

type DonutArcPathProps = {
  arc: DonutArc;
  slice: ProtoDonutSlice;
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

type DonutPartProps = {
  arcs: readonly DonutArc[];
  props: ProtoDonutChartProps;
};

const DonutArcs = ({
  arcs,
  props,
  onHover,
}: DonutPartProps & { onHover: (hover: DonutHover | null) => void }) => (
  <>
    {arcs.map((arc) => (
      <DonutArcPath
        key={props.slices[arc.index].key}
        arc={arc}
        slice={props.slices[arc.index]}
        amount={sliceAmount(props, arc)}
        onHover={onHover}
      />
    ))}
  </>
);

// Percentual sem casas sobre o traço; fatia zero não tem onde escrever.
const DonutArcLabels = ({ arcs, props }: DonutPartProps) => (
  <>
    {arcs
      .filter((arc) => arc.d)
      .map((arc) => (
        <text
          key={props.slices[arc.index].key}
          x={arc.labelX}
          y={arc.labelY}
          textAnchor="middle"
          fontSize={12}
          fontWeight={600}
          fill={props.slices[arc.index].textColor ?? "#fff"}
          pointerEvents="none"
        >
          {formatPercent(arc.share, 0)}
        </text>
      ))}
  </>
);

const DonutCenterText = ({
  value,
  caption,
}: Record<"value" | "caption", string>) => (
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

const DonutSvgLegend = ({ arcs, props }: DonutPartProps) => (
  <>
    {arcs.map((arc, row) => (
      <g
        key={props.slices[arc.index].key}
        transform={`translate(${DONUT_CENTER - 80} ${DONUT_SIZE + 16 + row * LEGEND_ROW})`}
      >
        <circle r={5} cx={5} cy={-4} fill={props.slices[arc.index].color} />
        <text x={16} fontSize={12} fill={INK}>
          {`${props.slices[arc.index].label} (${props.formatShare(arc.share)})`}
        </text>
      </g>
    ))}
  </>
);

// Legenda ao lado da rosca (`.ru-dn ul` do protótipo): nome e, embaixo, o
// valor com a fatia.
const DonutHtmlLegend = ({ arcs, props }: DonutPartProps) => (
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
  props: ProtoDonutChartProps;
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

// A variante "legend" mostra só o anel, em 180 px; a "center" leva a legenda
// no SVG, então a altura cresce uma linha por fatia.
const svgViewBox = (props: ProtoDonutChartProps) =>
  props.variant === "legend"
    ? DONUT_RING_VIEWBOX
    : `0 0 ${DONUT_SIZE} ${DONUT_SIZE + 8 + props.slices.length * LEGEND_ROW}`;

const SVG_SIZE_CLASS = {
  legend: "size-[180px]",
  center: "h-auto w-[min(100%,320px)]",
} as const;

/**
 * Rosca em SVG dos painéis, nas duas formas do protótipo (ver
 * `ProtoDonutChartProps`), com tooltip no ponteiro ou no foco de cada arco.
 * O `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoDonutChart variant="legend" label="Famílias por faixa de renda" slices={[{ key: "pobreza", label: "Pobreza", value: 49266, color: "#76253C" }]} valueLabel="Famílias" formatValue={formatPessoas} formatShare={(share) => formatPercent(share, 2)} />
 */
export const ProtoDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));

  return (
    <div className="@container">
      <div className="flex flex-col items-center justify-center gap-4 py-2 @[480px]:flex-row @[480px]:gap-6">
        <svg
          ref={svgRef}
          viewBox={svgViewBox(props)}
          role="group"
          aria-label={props.label}
          fontFamily={PROTO_CHART_FONT}
          className={`flex-none [font-variant-numeric:tabular-nums] ${SVG_SIZE_CLASS[props.variant]}`}
        >
          <DonutArcs arcs={arcs} props={props} onHover={setHover} />
          {props.variant === "center" ? (
            <>
              <DonutArcLabels arcs={arcs} props={props} />
              <DonutCenterText
                value={props.centerValue}
                caption={props.centerCaption}
              />
              <DonutSvgLegend arcs={arcs} props={props} />
            </>
          ) : null}
        </svg>
        {props.variant === "legend" ? (
          <DonutHtmlLegend arcs={arcs} props={props} />
        ) : null}
      </div>
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};
