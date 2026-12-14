"use client";

import type { Ref } from "react";
import {
  ProtoTooltip,
  tooltipAtElement,
  type TooltipAt,
} from "@/components/ProtoPanel/ProtoTooltip";
import { DONUT_STROKE, type DonutArc } from "@/features/panels/donutChart";

// Peças comuns às formas da rosca (`ProtoDonutChart` e `ProtoDonutSide`):
// tipos das props, arcos com hover e tooltip.

// Literais: a imagem baixada não enxerga as variáveis CSS do painel.
export const INK = "#1b1a1c";
export const MUTED = "#595557";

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
export type ProtoDonutCommonProps = {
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

  // Largura da dica (classe Tailwind), quando o rótulo do valor é longo e
  // quebraria linha no padrão de 240 px. Sem ela, a dica de sempre.
  tooltipWidthClassName?: string;
};

// "list" (`ruRendaBody`, rua): legenda em HTML ao lado da rosca, ou abaixo
// em card estreito, com valor e fatia. "center" (`terrBody`, quilombola e
// lixo): um número no furo e a legenda dentro do SVG, de dois jeitos:
// - `legend="below"` (padrão): percentual sobre cada arco e a legenda
//   centrada embaixo;
// - `legend="table"`: rótulo e % alinhado à direita, ao lado da rosca quando
//   cabe; sem o % sobre o traço, que não cabe em fatias finas (0,3% no
//   destino do lixo);
// - `legend="side"` (Figma de cisternas): rosca de 208 px e legenda ao lado,
//   com o nome em até 2 linhas e o % à direita; empilhadas no celular
//   (`buildDonutSideLayout`). Também sem o % sobre o traço.
// - `legend="row"` (Figma das Unidades de Conservação): rosca de 260 px e,
//   embaixo, uma linha em HTML com nome, valor e fatia ("Sim 140 (18,97%)").
//   Sem o % sobre o traço; a imagem baixada leva só o anel e o furo.
// `tableAmounts` (só com `legend="table"`; Figma do nível de instrução): a
// tabela ganha a coluna do número (`formatValue`) antes do % em cinza
// (`formatShare`), com fio entre as linhas, e vai até a borda direita do
// card (`buildDonutAmountTableLayout`). Sem ele, a tabela só com % fica como
// está no lixo e no esgotamento.
type ProtoDonutCenterProps = {
  variant: "center";
  centerValue: string;
  centerCaption: string;
} & (
  | { legend?: "below" | "table" | "side" | "row"; tableAmounts?: false }
  | { legend: "table"; tableAmounts: true }
);

export type ProtoDonutChartProps = ProtoDonutCommonProps &
  ({ variant: "list" } | ProtoDonutCenterProps);

export type DonutHover = { arc: DonutArc } & TooltipAt;

// "49.266 (87,56%)": o mesmo texto na lista, no tooltip e no leitor de tela.
export const sliceAmount = (
  props: ProtoDonutCommonProps,
  arc: DonutArc,
): string =>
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

export type DonutPartProps = {
  arcs: readonly DonutArc[];
  props: ProtoDonutChartProps;
};

export const DonutArcs = ({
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

// O tooltip guarda o arco: se as fatias mudam com ele aberto, o índice
// antigo pode não existir mais.
export const DonutTooltip = ({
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
      widthClassName={props.tooltipWidthClassName}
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
