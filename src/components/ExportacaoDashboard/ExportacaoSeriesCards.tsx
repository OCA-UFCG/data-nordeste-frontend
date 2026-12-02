"use client";

import type { ExportacaoCardProps } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_VALUE_LABELS,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_COLORS } from "@/components/ExportacaoDashboard/exportacaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { ProtoLineChart } from "@/components/ProtoPanel/ProtoLineChart";
import {
  MESES,
  type ExportacaoFilters,
} from "@/features/panels/exportacao/exportacaoFilters";
import {
  escalaDe,
  formatDolares,
  formatDolaresAxis,
  formatEscala,
} from "@/features/panels/exportacao/exportacaoFormat";

// Altura do miolo no Figma (colunas e rótulos), com as margens do SVG.
const CHART_HEIGHT = 240;

const SERIE_ANUAL = [
  {
    key: "fob",
    label: EXPORTACAO_VALUE_LABELS.fob,
    color: EXPORTACAO_COLORS.serie,
  },
];

// Nota da escala dos rótulos sobre o gráfico ("Valores sobre as colunas em
// US$ bilhões."): os rótulos levam só o número, para caberem no celular.
const EscalaNote = ({ onde, maior }: { onde: string; maior: number }) => {
  const escala = escalaDe(maior);

  return escala ? (
    <p className="mt-1 text-center text-xs text-grey-800">
      Valores sobre {onde} em US$ {escala}.
    </p>
  ) : null;
};

/**
 * Card "Dinâmica temporal": o mês escolhido em cada ano da série, uma coluna
 * por ano, qualquer que seja o Ano do filtro ("outubro de cada ano").
 *
 * @example <ExportacaoSerieAnualCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ExportacaoSerieAnualCard = ({
  data,
  place,
  state,
  onRetry,
}: ExportacaoCardProps) => {
  const chart = useSvgChart();
  const title = EXPORTACAO_CARD_TITLES.serieAnual;
  const serie = data.geral.serieAnual ?? [];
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
          <ProtoCardInfo title={title} text={EXPORTACAO_INFO.serieAnual} />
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
        valueLabel={EXPORTACAO_VALUE_LABELS.fob}
        formatValue={(value) => formatDolares(value)}
        formatLabel={(value) => formatEscala(value, maior)}
        formatTick={formatDolaresAxis}
        showValues
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
      <EscalaNote onde="as colunas" maior={maior} />
    </ProtoCard>
  );
};

const MES_CURTO = MESES.map(
  (nome) => nome.charAt(0).toUpperCase() + nome.slice(1, 3),
);

// "janeiro a agosto de 2026": do primeiro ao último mês com dado.
const describeMeses = (meses: readonly number[], ano: number) => {
  if (!meses.length) return String(ano);
  const primeiro = MESES[meses[0] - 1];
  const ultimo = MESES[meses[meses.length - 1] - 1];

  return meses.length === 1
    ? `${primeiro} de ${ano}`
    : `${primeiro} a ${ultimo} de ${ano}`;
};

const serieMensalSubtitle = (
  place: string,
  filters: ExportacaoFilters,
  meses: number[],
) => `${place} · ${describeMeses(meses, filters.ano)}`;

/**
 * Card "Dinâmica mensal" (aba Produto): os meses do ano escolhido, com a
 * área pintada e o valor sobre cada ponto na escala do maior mês; a nota
 * abaixo diz a escala ("Valores sobre os pontos em US$ bilhões.").
 *
 * @example <ExportacaoSerieMensalCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ExportacaoSerieMensalCard = ({
  data,
  place,
  state,
  onRetry,
}: ExportacaoCardProps) => {
  const chart = useSvgChart();
  const title = EXPORTACAO_CARD_TITLES.serieMensal;
  const serie = data.produto.serieMensal;
  const meses = serie.map((item) => item.mes);
  const maior = Math.max(0, ...serie.map((item) => item.fob));

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={title}
      subtitle={serieMensalSubtitle(place, data.filters, meses)}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={title} text={EXPORTACAO_INFO.serieMensal} />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      <ProtoLineChart
        label={title}
        categories={meses.map((mes) => MES_CURTO[mes - 1])}
        series={[
          {
            key: "fob",
            label: EXPORTACAO_VALUE_LABELS.fob,
            color: EXPORTACAO_COLORS.linha,
            values: serie.map((item) => item.fob),
          },
        ]}
        valueLabel={EXPORTACAO_VALUE_LABELS.fob}
        formatValue={(value) => formatDolares(value)}
        formatTick={formatDolaresAxis}
        formatPointLabel={(value) => formatEscala(value, maior)}
        area
        height={CHART_HEIGHT}
        svgRef={chart.ref}
      />
      <EscalaNote onde="os pontos" maior={maior} />
    </ProtoCard>
  );
};
