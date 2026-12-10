"use client";

import { useState } from "react";
import {
  DonutArcs,
  type DonutHover,
  type DonutPartProps,
  DonutTooltip,
  INK,
  MUTED,
  type ProtoDonutChartProps,
  sliceAmount,
} from "@/components/ProtoPanel/ProtoDonutParts";
import { AmountTableDonutChart } from "@/components/ProtoPanel/ProtoDonutAmountTable";
import { SideDonutChart } from "@/components/ProtoPanel/ProtoDonutSide";
import { PROTO_CHART_FONT } from "@/components/ProtoPanel/protoStyles";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import {
  buildDonutGeometry,
  buildDonutTableLayout,
  DONUT_CENTER,
  DONUT_RING_VIEWBOX,
  DONUT_SIZE,
  DONUT_TABLE_WIDTH,
  type DonutTableLayout,
} from "@/features/panels/donutChart";
import { formatPercent } from "@/features/panels/format";

export type {
  ProtoDonutChartProps,
  ProtoDonutSlice,
} from "@/components/ProtoPanel/ProtoDonutParts";

// Na variante "center" a legenda vai dentro do SVG, para a imagem baixada
// levá-la: uma linha por fatia abaixo da rosca.
const LEGEND_ROW = 22;

// Legenda em tabela: ao lado da rosca a partir desta largura do gráfico (a
// coluna de um card de meia largura no desktop); abaixo, embaixo dela.
const TABLE_SIDE_MIN_WIDTH = 520;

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

// Legenda em linha (`legend="row"`): bolinha, nome e o valor com a fatia em
// negrito. Em coluna no card estreito (Figma mobile) e numa linha a partir
// de 480 px, quebrando se não couber.
const DonutRowLegend = ({ arcs, props }: DonutPartProps) => (
  <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-xs text-grey-1100 @[480px]:flex-row @[480px]:flex-wrap @[480px]:justify-center @[480px]:gap-x-5">
    {arcs.map((arc) => (
      <li
        key={props.slices[arc.index].key}
        className="flex items-center gap-1.5"
      >
        <i
          className="size-2.5 rounded-full"
          style={{ background: props.slices[arc.index].color }}
        />
        <span>{props.slices[arc.index].label}</span>
        <b className="font-semibold [font-variant-numeric:tabular-nums]">
          {sliceAmount(props, arc)}
        </b>
      </li>
    ))}
  </ul>
);

const isRowLegend = (props: ProtoDonutChartProps) =>
  props.variant === "center" && props.legend === "row";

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
  if (props.legend === "row") {
    return {
      viewBox: DONUT_RING_VIEWBOX,
      sizeClass: "h-auto w-[min(100%,260px)]",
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
        {frame.table || isRowLegend(props) ? null : (
          <DonutArcLabels arcs={arcs} props={props} />
        )}
        <DonutCenterText
          value={props.centerValue}
          caption={props.centerCaption}
        />
      </g>
      {frame.table ? (
        <DonutTableLegend arcs={arcs} props={props} layout={frame.table} />
      ) : null}
      {frame.table || isRowLegend(props) ? null : (
        <DonutSvgLegend arcs={arcs} props={props} />
      )}
    </>
  );
};

const FramedDonutChart = ({ svgRef, ...props }: ProtoDonutChartProps) => {
  const [hover, setHover] = useState<DonutHover | null>(null);
  const { ref: boxRef, width } = useElementWidth();
  const { arcs } = buildDonutGeometry(props.slices.map((item) => item.value));
  const frame = donutFrame(props, width);

  return (
    <div ref={boxRef} className="@container">
      <div
        className={`flex flex-col items-center justify-center gap-4 py-2 ${isRowLegend(props) ? "" : "@[480px]:flex-row @[480px]:gap-6"}`}
      >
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
        {isRowLegend(props) ? (
          <DonutRowLegend arcs={arcs} props={props} />
        ) : null}
      </div>
      {hover ? <DonutTooltip hover={hover} props={props} /> : null}
    </div>
  );
};

/**
 * Rosca em SVG dos painéis, nas formas do protótipo e do Figma (ver
 * `ProtoDonutChartProps`), com tooltip no ponteiro ou no foco de cada arco.
 * O `svgRef` vai para o "Baixar imagem" do card (`useSvgChart`).
 *
 * @example <ProtoDonutChart variant="list" label="Famílias por faixa de renda" slices={[{ key: "pobreza", label: "Pobreza", value: 49266, color: "#76253C" }]} valueLabel="Famílias" formatValue={formatPessoas} formatShare={(share) => formatPercent(share, 2)} />
 */
export const ProtoDonutChart = (props: ProtoDonutChartProps) => {
  if (props.variant !== "center") return <FramedDonutChart {...props} />;
  if (props.legend === "side") return <SideDonutChart {...props} />;

  // INTENTIONAL: a tabela com número tem componente próprio; sem
  // `tableAmounts`, a tabela só com % (lixo, esgotamento) segue no
  // `FramedDonutChart` sem mudar uma linha.
  if (props.tableAmounts) return <AmountTableDonutChart {...props} />;

  return <FramedDonutChart {...props} />;
};
