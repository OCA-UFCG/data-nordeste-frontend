"use client";

import type { ReactNode, Ref } from "react";
import {
  ProtoCard,
  type ProtoCardKind,
  type ProtoCardState,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoHBarChart,
  type ProtoHBarChartProps,
} from "@/components/ProtoPanel/ProtoHBarChart";

export type CagedChartCardProps = {
  title: string;
  subtitle: string;
  info: ReactNode;
  state: ProtoCardState;
  onRetry: () => void;
  kind?: ProtoCardKind;

  // Entre o cabeçalho e o gráfico (o aviso "clique para detalhar").
  notice?: ReactNode;
  children: (svgRef: Ref<SVGSVGElement>) => ReactNode;
};

/**
 * Card de gráfico do CAGED: título, subtítulo, ⓘ e o menu (baixar imagem do
 * SVG, compartilhar). Ocupa a altura toda da célula da grade.
 *
 * @example <CagedChartCard title="Saldo de emprego por faixa etária" subtitle="Nordeste · agosto de 2026" info="…" state="ok" onRetry={retry}>{(svgRef) => <ProtoHBarChart … svgRef={svgRef} />}</CagedChartCard>
 */
export const CagedChartCard = ({
  title,
  info,
  notice,
  kind = "rank",
  children,
  ...card
}: CagedChartCardProps) => {
  const chart = useSvgChart();

  return (
    <div className="flex min-w-0 flex-col [&>*]:flex-1">
      <ProtoCard
        {...card}
        title={title}
        kind={kind}
        actions={
          <>
            <ProtoCardInfo title={title} text={info} />
            <ProtoCardMenu title={title} chart={chart} />
          </>
        }
      >
        {notice}
        {children(chart.ref)}
      </ProtoCard>
    </div>
  );
};

/**
 * Recorte sem linha nenhuma para o gráfico (município pequeno num mês parado).
 *
 * @example <CagedSemMovimentacao />
 */
export const CagedSemMovimentacao = () => (
  <p className="py-6 text-center text-sm text-grey-800">
    Sem movimentação neste recorte.
  </p>
);

/**
 * Barras horizontais do CAGED, ou o aviso de recorte sem movimentação. Os
 * nomes quebram em duas linhas no celular.
 *
 * @example <CagedBarras label="Ranking…" rows={rows} valueLabel="Saldo de empregos" formatValue={formatNumber} svgRef={svgRef} />
 */
export const CagedBarras = ({ rows, ...props }: ProtoHBarChartProps) =>
  rows.length ? (
    <ProtoHBarChart rows={rows} wrapLabels="narrow" {...props} />
  ) : (
    <CagedSemMovimentacao />
  );
