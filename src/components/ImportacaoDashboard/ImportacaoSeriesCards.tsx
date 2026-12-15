"use client";

import { COMEX_CHART_HEIGHT } from "@/components/ExportacaoDashboard/ExportacaoSeriesCards";
import { withSecaoSubtitle } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import type { ImportacaoCardProps } from "@/components/ImportacaoDashboard/importacaoCardProps";
import { IMPORTACAO_INFO } from "@/components/ImportacaoDashboard/importacaoInfo";
import {
  IMPORTACAO_CARD_TITLES,
  IMPORTACAO_VALUE_LABELS,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import { IMPORTACAO_COLORS } from "@/components/ImportacaoDashboard/importacaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoLineChart } from "@/components/ProtoPanel/ProtoLineChart";
import {
  formatDolares,
  formatDolaresAxis,
  formatValorMedio,
} from "@/features/panels/exportacao/exportacaoFormat";
import {
  describeMeses,
  MESES,
  mesCurto,
} from "@/features/panels/periodoMensal";

const SERIE_ANUAL = [
  {
    key: "fob",
    label: IMPORTACAO_VALUE_LABELS.fob,
    color: IMPORTACAO_COLORS.serie,
  },
];

/**
 * Card "Dinâmica temporal" (aba Geral): o mês escolhido em cada ano da série,
 * uma coluna por ano, qualquer que seja o Ano do filtro.
 *
 * @example <ImportacaoSerieAnualCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ImportacaoSerieAnualCard = ({
  data,
  place,
  state,
  onRetry,
}: ImportacaoCardProps) => {
  const chart = useSvgChart();
  const title = IMPORTACAO_CARD_TITLES.serieAnual;
  const serie = data.geral.serieAnual ?? [];

  // Sem a nota de escala (item 15 da revisão), o rótulo das colunas traz "$" e
  // a escala do maior ano: com o maior em $2,76 Bi, um ano de $520 Mi sai
  // "$0,52 Bi".
  const maior = Math.max(0, ...serie.map((item) => item.fob));

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={`${place} · ${MESES[data.filters.mes - 1]} de cada ano`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={title} text={IMPORTACAO_INFO.serieAnual} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoColumnChart
        label={title}
        groups={serie.map((item) => ({
          label: String(item.ano),
          values: [item.fob],
        }))}
        series={SERIE_ANUAL}
        valueLabel={IMPORTACAO_VALUE_LABELS.fob}
        formatValue={(value) => formatDolares(value)}
        formatLabel={(value) => formatDolares(value, maior)}
        formatTick={formatDolaresAxis}
        showValues
        height={COMEX_CHART_HEIGHT}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};

/**
 * Card "Dinâmica mensal do valor médio" (aba Por produto): US$/kg de cada mês
 * do ano escolhido, com a seção do filtro; o valor sobre cada ponto.
 *
 * @example <ImportacaoValorMedioMensalCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ImportacaoValorMedioMensalCard = ({
  data,
  place,
  state,
  onRetry,
}: ImportacaoCardProps) => {
  const chart = useSvgChart();
  const title = IMPORTACAO_CARD_TITLES.serieValorMedio;
  const serie = data.produto.serieValorMedio;
  const meses = serie.map((item) => item.mes);
  const subtitle = `${place} · ${describeMeses(meses, data.filters.ano)}`;

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={withSecaoSubtitle(subtitle, data)}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={title} text={IMPORTACAO_INFO.serieValorMedio} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoLineChart
        label={title}
        categories={meses.map((mes) => mesCurto(mes))}
        series={[
          {
            key: "valorMedio",
            label: IMPORTACAO_VALUE_LABELS.valorMedio,
            color: IMPORTACAO_COLORS.linha,
            values: serie.map((item) => item.valor),
          },
        ]}
        valueLabel={IMPORTACAO_VALUE_LABELS.valorMedio}
        formatValue={formatValorMedio}
        formatTick={formatValorMedio}
        formatPointLabel={formatValorMedio}
        height={COMEX_CHART_HEIGHT}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
