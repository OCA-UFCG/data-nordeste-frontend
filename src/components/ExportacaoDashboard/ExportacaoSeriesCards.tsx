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
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import {
  escalaDe,
  formatDolares,
  formatDolaresAxis,
} from "@/features/panels/exportacao/exportacaoFormat";
import { formatEscala } from "@/features/panels/format";
import {
  describeMeses,
  MESES,
  mesCurto,
} from "@/features/panels/periodoMensal";

// Altura do miolo no Figma (colunas e rótulos), com as margens do SVG.
export const COMEX_CHART_HEIGHT = 240;

const CHART_HEIGHT = COMEX_CHART_HEIGHT;

const SERIE_ANUAL = [
  {
    key: "fob",
    label: EXPORTACAO_VALUE_LABELS.fob,
    color: EXPORTACAO_COLORS.serie,
  },
];

/**
 * Nota da escala dos rótulos sobre o gráfico ("Valores sobre as colunas em
 * US$ bilhões."): os rótulos levam só o número, para caberem no celular.
 *
 * @example <EscalaNote onde="as colunas" maior={3.74e9} />
 */
export const EscalaNote = ({
  onde,
  maior,
}: {
  onde: string;
  maior: number;
}) => {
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
          <ProtoCardInfo
            title={title}
            text={protoInfoContent(EXPORTACAO_INFO.serieAnual)}
          />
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

// "janeiro a agosto de 2026": do primeiro ao último mês com dado.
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
        categories={meses.map((mes) => mesCurto(mes))}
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
