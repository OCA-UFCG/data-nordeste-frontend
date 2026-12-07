"use client";

import { type Ref, useState } from "react";
import type { ProtoDonutSlice } from "@/components/ProtoPanel/ProtoDonutParts";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import {
  buildPieSlices,
  PIE_SIZE,
  type PieSlice,
} from "@/features/panels/pieChart";

// `label`: nome do gráfico para leitores de tela (o título do card).
export type ProtoPieChartProps = {
  label: string;

  // Fatias na ordem do desenho (do topo, sentido horário) e da legenda.
  slices: readonly ProtoDonutSlice[];

  // Rótulo do número no tooltip ("Contratações").
  valueLabel: string;
  formatValue: (value: number) => string;

  // A fatia do total, de 0 a 100, já com o "%" ("64,4%").
  formatShare: (share: number) => string;
  svgRef?: Ref<SVGSVGElement>;
};

type PieHover = { slice: PieSlice } & TooltipAt;

// Sem o `svgRef`: as peças recebem as props inteiras, e o lint não deixa
// passar uma ref adiante durante o render.
type PieProps = Omit<ProtoPieChartProps, "svgRef">;

const amountOf = (props: PieProps, slice: PieSlice) =>
  `${props.formatValue(slice.value)} (${props.formatShare(slice.share)})`;

const WedgeShape = ({ slice, color }: { slice: PieSlice; color: string }) =>
  slice.d === "full" ? (
    <circle cx={PIE_SIZE / 2} cy={PIE_SIZE / 2} r={PIE_SIZE / 2} fill={color} />
  ) : (
    <path d={slice.d ?? ""} fill={color} stroke="#fff" strokeWidth={1} />
  );

const Wedge = ({
  slice,
  props,
  onHover,
}: {
  slice: PieSlice;
  props: PieProps;
  onHover: (hover: PieHover | null) => void;
}) => {
  const { label, color } = props.slices[slice.index];
  const at = (event: { clientX: number; clientY: number }) =>
    onHover({ slice, x: event.clientX, y: event.clientY });

  return (
    <g
      tabIndex={0}
      role="img"
      aria-label={`${label}: ${amountOf(props, slice)}`}
      className="cursor-pointer outline-none hover:opacity-85 focus-visible:opacity-80"
      onPointerEnter={at}
      onPointerMove={at}
      onPointerLeave={() => onHover(null)}
      onFocus={(event) =>
        onHover({ slice, ...tooltipAtElement(event.currentTarget) })
      }
      onBlur={() => onHover(null)}
    >
      <WedgeShape slice={slice} color={color} />
    </g>
  );
};

// Legenda em lista (Figma do FNE): quadrado da cor, nome e o % à direita.
const PieLegend = ({ pie, props }: { pie: PieSlice[]; props: PieProps }) => (
  <ul className="flex min-w-[180px] flex-1 flex-col text-xs leading-4 text-[#292829] max-[700px]:w-full">
    {pie.map((slice) => {
      const { key, label, color } = props.slices[slice.index];

      return (
        <li
          key={key}
          className="flex items-center gap-2 border-b border-[#EFEFEF] py-[5px]"
        >
          <span
            aria-hidden="true"
            className="size-2.5 flex-none rounded-[2px]"
            style={{ background: color }}
          />
          <span className="flex-1">{label}</span>
          <b className="font-semibold [font-variant-numeric:tabular-nums]">
            {props.formatShare(slice.share)}
          </b>
        </li>
      );
    })}
  </ul>
);

/**
 * Pizza com a legenda em lista ao lado (abaixo no celular), como no Figma do
 * FNE. Total zero não desenha fatia: quem chama mostra o aviso no lugar. A
 * legenda é HTML, então a imagem baixada leva só a pizza.
 *
 * @example <ProtoPieChart label="Porte" slices={[{ key: "mini", label: "Mini", value: 64, color: "#BBE880" }]} valueLabel="Contratações" formatValue={String} formatShare={(share) => `${share}%`} />
 */
export const ProtoPieChart = ({ svgRef, ...props }: ProtoPieChartProps) => {
  const [hover, setHover] = useState<PieHover | null>(null);
  const pie = buildPieSlices(props.slices.map((slice) => slice.value));
  const hovered = hover ? props.slices[hover.slice.index] : undefined;

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`}
        role="group"
        aria-label={props.label}
        className="size-[180px] flex-none overflow-visible"
      >
        {pie.map((slice) =>
          slice.d ? (
            <Wedge
              key={props.slices[slice.index].key}
              slice={slice}
              props={props}
              onHover={setHover}
            />
          ) : null,
        )}
      </svg>
      <PieLegend pie={pie} props={props} />
      {hover && hovered ? (
        <ProtoTooltip
          at={hover}
          title={hovered.label}
          rows={[
            {
              color: hovered.color,
              label: props.valueLabel,
              value: amountOf(props, hover.slice),
            },
          ]}
        />
      ) : null}
    </div>
  );
};
