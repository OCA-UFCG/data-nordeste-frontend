"use client";

import { type ReactNode, type Ref, useMemo } from "react";
import { FNE_CARD_INFO } from "@/components/FneDashboard/fneCardInfo";
import {
  FNE_CARD_TITLES,
  FNE_NO_CONTRACTS,
  FNE_VALUE_LABELS,
  type FneTextCard,
} from "@/components/FneDashboard/fneCardTexts";
import {
  ProtoCard,
  type ProtoCardState,
  ProtoInlineNotice,
} from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import {
  type HBarValueRoom,
  ProtoHBarChart,
} from "@/components/ProtoPanel/ProtoHBarChart";
import { ProtoPieChart } from "@/components/ProtoPanel/ProtoPieChart";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import type { ChartPoint } from "@/features/panels/chartOptions";
import { COLUMN_NARROW_WIDTH } from "@/features/panels/columnChart";
import { formatPercent } from "@/features/panels/format";
import {
  type FneChartKey,
  fneChartRows,
} from "@/features/panels/fne/fneChartRows";
import type { FneVisao } from "@/features/panels/fne/fneFilters";
import {
  FNE_CHART_LABEL_FORMATTERS,
  FNE_FORMATTERS,
  FNE_TICK_FORMATTERS,
} from "@/features/panels/fne/fneLabels";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";
import { describeFneSelection } from "@/features/panels/fne/fneSelection";

export type FneCardProps = {
  data: FnePanelData;
  visao: FneVisao;
  state: ProtoCardState;
  onRetry: () => void;
};

// Verde das colunas e barras do Figma (a 1ª classe do mapa).
const FNE_GREEN = "#00BD47";

// Cores das fatias do Figma; "Pequeno-médio" não está nele.
const PORTE_COLORS: Record<string, string> = {
  "Grande": "#D29EFF",
  "Médio": "#966400",
  "Médio I": "#3F6EFF",
  "Médio II": "#769FFF",
  "Micro": "#7355CF",
  "Mini": "#BBE880",
  "Pequeno": "#72FFAA",
  "Pequeno-médio": "#F7BAD3",
};

// Espaço do número ao lado da barra, também no card estreito (meia largura
// e celular): "R$ 31,90 Bi" é mais largo que "1,3 Mi".
const VALUE_ROOM: Record<FneVisao, HBarValueRoom> = {
  quantidade: { wide: 64, narrow: 64 },
  valor: { wide: 84, narrow: 84 },
};

const SERIES = (visao: FneVisao) => [
  { key: "fne", label: FNE_VALUE_LABELS[visao], color: FNE_GREEN },
];

// "64,4%", "13%" e "0%", como na legenda do Figma.
const formatShare = (share: number) =>
  formatPercent(share, 1).replace(",0%", "%");

const useRows = (data: FnePanelData, chart: FneChartKey, visao: FneVisao) =>
  useMemo(() => fneChartRows(data, chart, visao), [data, chart, visao]);

const FneChartCard = ({
  chart,
  data,
  visao,
  rows,
  children,
  ...status
}: FneCardProps & {
  chart: FneTextCard;
  rows: ChartPoint[];
  children: (svgRef: Ref<SVGSVGElement>) => ReactNode;
}) => {
  const svg = useSvgChart();
  const title = FNE_CARD_TITLES[visao][chart];
  const empty = !rows.some((row) => row.value > 0);

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={describeFneSelection(data)}
      kind="line"
      bodyClassName="flex flex-col justify-center"
      actions={
        <>
          <ProtoCardInfo title={title} text={FNE_CARD_INFO[visao][chart]} />
          <ProtoCardMenu title={title} chart={svg} />
        </>
      }
    >
      {empty ? (
        <ProtoInlineNotice>{FNE_NO_CONTRACTS}</ProtoInlineNotice>
      ) : (
        children(svg.ref)
      )}
    </ProtoCard>
  );
};

const FneHBars = ({
  rows,
  visao,
  title,
  svgRef,
}: {
  rows: ChartPoint[];
  visao: FneVisao;
  title: string;
  svgRef: Ref<SVGSVGElement>;
}) => (
  <ProtoHBarChart
    label={title}
    rows={rows.map((row) => ({ ...row, color: FNE_GREEN }))}
    valueLabel={FNE_VALUE_LABELS[visao]}
    formatValue={FNE_CHART_LABEL_FORMATTERS[visao]}
    labelWidth={{ wide: 190, narrow: 120 }}
    valueRoom={VALUE_ROOM[visao]}
    wrapLabels="narrow"
    svgRef={svgRef}
  />
);

/**
 * Card de barras deitadas (Semiárido, porte populacional, tipologia PNDR e
 * RIDE), na ordem do Figma.
 *
 * @example <FneBarsCard chart="rides" data={panel} visao="valor" state="ok" onRetry={retry} />
 */
export const FneBarsCard = ({
  chart,
  ...props
}: FneCardProps & { chart: FneChartKey }) => {
  const rows = useRows(props.data, chart, props.visao);

  return (
    <FneChartCard {...props} chart={chart} rows={rows}>
      {(svgRef) => (
        <FneHBars
          rows={rows}
          visao={props.visao}
          title={FNE_CARD_TITLES[props.visao][chart]}
          svgRef={svgRef}
        />
      )}
    </FneChartCard>
  );
};

// Colunas na largura toda; em card mais estreito (os setores na meia
// largura, o celular), os rótulos em reais se sobrepõem: viram barras
// deitadas, como no CAGED.
// WHY limite maior nos setores: na meia largura (~580 px numa tela de 1440)
// os 8 nomes ("Comércio e serviços"...) se sobrepunham sob as colunas
// (revisão dos painéis, 14/12/2026).
const SETORES_NARROW_WIDTH = 900;

const ColumnsOrBars = ({
  rows,
  visao,
  title,
  height,
  narrowBelow,
  svgRef,
}: {
  rows: ChartPoint[];
  visao: FneVisao;
  title: string;
  height: number;
  narrowBelow: number;
  svgRef: Ref<SVGSVGElement>;
}) => {
  const { ref, width } = useElementWidth();
  const narrow = width > 0 && width < narrowBelow;

  return (
    <div ref={ref} className="min-w-0">
      {narrow ? (
        <FneHBars rows={rows} visao={visao} title={title} svgRef={svgRef} />
      ) : (
        <ProtoColumnChart
          label={title}
          groups={rows.map((row) => ({
            label: row.label,
            values: [row.value],
          }))}
          series={SERIES(visao)}
          valueLabel={FNE_VALUE_LABELS[visao]}
          formatValue={FNE_FORMATTERS[visao]}
          formatLabel={FNE_CHART_LABEL_FORMATTERS[visao]}
          formatTick={FNE_TICK_FORMATTERS[visao]}
          showValues
          height={height}
          svgRef={svgRef}
        />
      )}
    </div>
  );
};

/**
 * Card de colunas (setores ou estados): uma coluna por categoria, em ordem
 * alfabética. Vira barras deitadas em card estreito: abaixo de 900 px nos
 * setores (o que inclui a meia largura no desktop) e de 560 px nos estados.
 *
 * @example <FneColumnsCard chart="estados" data={panel} visao="quantidade" state="ok" onRetry={retry} />
 */
export const FneColumnsCard = ({
  chart,
  ...props
}: FneCardProps & { chart: "setores" | "estados" }) => {
  const rows = useRows(props.data, chart, props.visao);

  return (
    <FneChartCard {...props} chart={chart} rows={rows}>
      {(svgRef) => (
        <ColumnsOrBars
          rows={rows}
          visao={props.visao}
          title={FNE_CARD_TITLES[props.visao][chart]}
          height={chart === "estados" ? 260 : 230}
          narrowBelow={
            chart === "setores" ? SETORES_NARROW_WIDTH : COLUMN_NARROW_WIDTH
          }
          svgRef={svgRef}
        />
      )}
    </FneChartCard>
  );
};

/**
 * Card "Percentual de contratações por porte empresarial": pizza com a
 * legenda em lista (decisão 1 do spec: componente novo, não a rosca).
 *
 * @example <FnePorteCard data={panel} visao="valor" state="ok" onRetry={retry} />
 */
export const FnePorteCard = (props: FneCardProps) => {
  const rows = useRows(props.data, "portes", props.visao);

  return (
    <FneChartCard {...props} chart="portes" rows={rows}>
      {(svgRef) => (
        <ProtoPieChart
          label={FNE_CARD_TITLES[props.visao].portes}
          slices={rows.map((row) => ({
            key: row.label,
            label: row.label,
            value: row.value,
            color: PORTE_COLORS[row.label] ?? FNE_GREEN,
          }))}
          valueLabel={FNE_VALUE_LABELS[props.visao]}
          formatValue={FNE_FORMATTERS[props.visao]}
          formatShare={formatShare}
          svgRef={svgRef}
        />
      )}
    </FneChartCard>
  );
};
