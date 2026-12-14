"use client";

import type { ReactNode } from "react";
import {
  ProtoCard,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoTooltipTarget } from "@/components/ProtoPanel/ProtoTooltipTarget";
import { formatShare } from "@/features/panels/demografia/demografiaAnalise";
import {
  sexColumns,
  type SexColumn,
} from "@/features/panels/demografia/perfilCharts";
import { formatPessoas } from "@/features/panels/format";

const TITLE = "População por sexo";

const COLUMN_COLOR: Record<SexColumn["label"], string> = {
  Mulher: "#c2395f",
  Homem: "#96b02e",
};

// A altura da coluna é a fração da maior (`--sh`, definida no corpo do card).
const SexColumnView = ({
  column,
  total,
}: {
  column: SexColumn;
  total: number;
}) => (
  <ProtoTooltipTarget
    className="flex flex-col items-center"
    label={`${column.label}: ${formatPessoas(column.value)} (${formatShare(column.value, total)})`}
    tip={{
      title: column.label,
      rows: [
        {
          color: COLUMN_COLOR[column.label],
          label: "Pessoas",
          value: `${formatPessoas(column.value)} (${formatShare(column.value, total)})`,
        },
      ],
    }}
  >
    <span className="text-[13px] font-semibold tabular-nums">
      {formatPessoas(column.value)}
    </span>
    <i
      className="w-[104px] rounded-t-[2px] max-[700px]:w-[92px]"
      style={{
        height: `calc(var(--sh) * ${column.ratio})`,
        background: COLUMN_COLOR[column.label],
      }}
    />
    <span className="mt-0.5 text-[12px]">{column.label}</span>
  </ProtoTooltipTarget>
);

export type ProtoSexoCardProps = {
  sexo: { mulheres: number; homens: number };
  subtitle: string;
  state: ProtoCardState;
  onRetry: () => void;

  // Texto do "i"; sem ele, o card não mostra o botão (Perfil demográfico).
  // ReactNode: o perfil manda dois parágrafos (`ProtoInfoParagraphs`).
  info?: ReactNode;
};

/**
 * Card "População por sexo": duas colunas, mulheres e homens, com a altura
 * proporcional e o valor de cada uma. Usado pelo Perfil demográfico e pela
 * População quilombola.
 *
 * @example <ProtoSexoCard sexo={{ mulheres: 454_553, homens: 451_784 }} subtitle="Nordeste · 2022" state="ok" onRetry={retry} />
 */
export const ProtoSexoCard = ({
  sexo,
  subtitle,
  state,
  onRetry,
  info,
}: ProtoSexoCardProps) => (
  <ProtoCard
    title={TITLE}
    subtitle={subtitle}
    kind="rank"
    state={state}
    onRetry={onRetry}
    bodyClassName="flex flex-col justify-end [--sh:290px] max-[1000px]:[--sh:240px] max-[700px]:[--sh:200px]"
    actions={
      <>
        {info ? <ProtoCardInfo title={TITLE} text={info} /> : null}
        <ProtoCardMenu title={TITLE} />
      </>
    }
  >
    <div className="flex items-end justify-center gap-8">
      {sexColumns(sexo).map((column) => (
        <SexColumnView
          key={column.label}
          column={column}
          total={sexo.mulheres + sexo.homens}
        />
      ))}
    </div>
  </ProtoCard>
);
