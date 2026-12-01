"use client";

import { type Ref, useState } from "react";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildDonutGeometry,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RING_VIEWBOX,
  DONUT_SIZE,
  DONUT_STROKE,
  DONUT_TABLE_WIDTH,
  type DonutArc,
  type DonutTableLayout,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
const INK = "#1b1a1c";
const MUTED = "#595557";

// Na variante "center" a legenda vai dentro do SVG, para a imagem baixada
// levá-la: uma linha por fatia abaixo da rosca.
const LEGEND_ROW = 22;

// Legenda em tabela: ao lado da rosca a partir desta largura do gráfico (a
// coluna de um card de meia largura no desktop); abaixo, embaixo dela.
const TABLE_SIDE_MIN_WIDTH = 520;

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

// "list" (`ruRendaBody`, rua): legenda em HTML ao lado da rosca, ou abaixo
// em card estreito, com valor e fatia. "center" (`terrBody`, quilombola e
// lixo): um número no furo e a legenda dentro do SVG, de dois jeitos:
// - `legend="below"` (padrão): percentual sobre cada arco e a legenda
//   centrada embaixo;
// - `legend="table"`: rótulo e % alinhado à direita, ao lado da rosca quando
//   cabe; sem o % sobre o traço, que não cabe em fatias finas (0,3% no
//   destino do lixo).
export type ProtoDonutChartProps = ProtoDonutCommonProps &
  (
    | { variant: "list" }
    | {
        variant: "center";
        centerValue: string;
        centerCaption: string;
        legend?: "below" | "table";
      }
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

// Uma linha por fatia: bolinha, rótulo (quebrado em linhas) e o % com uma
// casa à direita, como no Figma do destino do lixo.
const DonutTableLegend = ({
  arcs,
  props,
  layout,
}: DonutPartProps & { layout: DonutTableLayout }) => (
  <>
    {arcs.map((arc) => (
      <g
        key={props.slices[arc.index].key}
        transform={`translate(${layout.legendX} ${layout.rows[arc.index].y})`}
      >
        <circle r={5} cx={5} cy={-4} fill={props.slices[arc.index].color} />
        <text x={16} fontSize={12} fill={INK}>
          {layout.rows[arc.index].lines.map((line, lineIndex) => (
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
          {formatPercent(arc.share, 1)}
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

type DonutFrame = {
  viewBox: string;
  sizeClass: string;
  donutX: number;
  table: DonutTableLayout | null;
};

// "list": só o anel, em 180 px. "center" com a legenda embaixo: a altura
// cresce uma linha por fatia. Em tabela, a letra fica perto de 12 px: ao lado
// ocupa a coluna do card; empilhada (300 px de viewBox), até 360 px.
const donutFrame = (props: ProtoDonutChartProps, width: number): DonutFrame => {
  if (props.variant === "list") {
    return {
      viewBox: DONUT_RING_VIEWBOX,
      sizeClass: "size-[180px]",
      donutX: 0,
      table: null,
    };
  }
  if (props.legend !== "table") {
    return {
      viewBox: `0 0 ${DONUT_SIZE} ${DONUT_SIZE + 8 + props.slices.length * LEGEND_ROW}`,
      sizeClass: "h-auto w-[min(100%,320px)]",
      donutX: 0,
      table: null,
    };
  }
  const side = width >= TABLE_SIDE_MIN_WIDTH;
  const table = buildDonutTableLayout(
    props.slices.map((slice) => slice.label),
    side,
  );

  return {
    viewBox: `0 0 ${table.width} ${table.height}`,
    sizeClass: side
      ? "h-auto w-full max-w-[620px]"
      : "h-auto w-full max-w-[360px]",
    donutX: table.donutX,
    table,
  };
};

// Número no furo, % sobre o traço (só com a legenda embaixo) e a legenda.
const DonutCenterParts = ({
  arcs,
  props,
  frame,
}: DonutPartProps & { frame: DonutFrame }) => {
  if (props.variant !== "center") return null;

  return (
    <>
      <g transform={`translate(${frame.donutX} 0)`}>
        {frame.table ? null : <DonutArcLabels arcs={arcs} props={props} />}
        <DonutCenterText
          value={props.centerValue}
          caption={props.centerCaption}
        />
      </g>
      {frame.table ? (
        <DonutTableLegend arcs={arcs} props={props} layout={frame.table} />
      ) : (
        <DonutSvgLegend arcs={arcs} props={props} />
      )}
    </>
  );
};

/**
 * Rosca em SVG dos painéis, nas formas do protótipo e do Figma (ver
 * `ProtoDonutChartProps`), com tooltip no ponteiro ou no foco de cada arco.
 * O `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoDonutChart variant="list" label="Famílias por faixa de renda" slices={[{ key: "pobreza", label: "Pobreza", value: 49266, color: "#76253C" }]} valueLabel="Famílias" formatValue={formatPessoas} formatShare={(share) => formatPercent(share, 2)} />
 */
export const ProtoDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref: boxRef, width } = useElementWidth();
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));
  const frame = donutFrame(props, width);

  return (
    <div ref={boxRef} className="@container">
      <div className="flex flex-col items-center justify-center gap-4 py-2 @[480px]:flex-row @[480px]:gap-6">
        <svg
          ref={svgRef}
          viewBox={frame.viewBox}
          role="group"
          aria-label={props.label}
          fontFamily={PROTO_CHART_FONT}
          className={`flex-none [font-variant-numeric:tabular-nums] ${frame.sizeClass}`}
        >
          <g transform={`translate(${frame.donutX} 0)`}>
            <DonutArcs arcs={arcs} props={props} onHover={setHover} />
          </g>
          <DonutCenterParts arcs={arcs} props={props} frame={frame} />
        </svg>
        {props.variant === "list" ? (
          <DonutHtmlLegend arcs={arcs} props={props} />
        ) : null}
      </div>
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};
