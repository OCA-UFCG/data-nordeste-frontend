"use client";

import { ConservacaoCardActions } from "@/components/ConservacaoDashboard/ConservacaoCardActions";
import type { ConservacaoCardProps } from "@/components/ConservacaoDashboard/conservacaoCardProps";
import {
  CONSERVACAO_ACUMULADO_LABEL,
  CONSERVACAO_CARD_INFO,
  CONSERVACAO_CARD_TITLES,
} from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  CONSERVACAO_COLORS,
  formatHectares,
} from "@/components/ConservacaoDashboard/conservacaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { useSvgChart } from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoLineChart } from "@/components/ProtoPanel/ProtoLineChart";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";

const { title: TITLE } = CONSERVACAO_CARD_TITLES.acumulado;

// Eixo como no Figma: "0", "10 Mi", "20 Mi", "30 Mi".
const formatAxis = (value: number) =>
  value === 0 ? "0" : formatHectares(value).replace(/,00 /, " ");

/**
 * Marcas do eixo de tempo: os anos redondos (de `step` em `step`) dentro do
 * período da série, como no Figma (1950, 1960, … 2020; no celular, de 20 em
 * 20). Sem ano redondo no período (um município com uma UC só, de 2004), o
 * primeiro e o último ano, para o eixo não ficar sem ano (Doc, seção 20).
 *
 * @example decadeTicks(1946, 2025, 20) // [1950, 1970, 1990, 2010]
 * @example decadeTicks(2004, 2004) // [2004]
 */
export const decadeTicks = (
  first: number,
  last: number,
  step = 10,
): number[] => {
  const start = Math.ceil(first / 10) * 10;
  const ticks = Array.from(
    { length: Math.max(0, Math.floor((last - start) / step) + 1) },
    (_, index) => start + index * step,
  );

  return ticks.length ? ticks : [...new Set([first, last])];
};

const timeAxisOf = ({ acumulado }: ConservacaoPanelData) => {
  const positions = acumulado.map((item) => item.ano);

  const first = positions[0] ?? 0;
  const last = positions.at(-1) ?? 0;

  return {
    positions,
    ticks: decadeTicks(first, last),
    narrowTicks: decadeTicks(first, last, 20),
  };
};

/**
 * Subtítulo do acumulado: o lugar e o período da série, lido dos dados.
 *
 * @example acumuladoSubtitle(panel, "Nordeste") // "Nordeste · em hectares, 1946 a 2025"
 */
export const acumuladoSubtitle = (
  { acumulado }: ConservacaoPanelData,
  place: string,
): string => {
  if (!acumulado.length) return `${place} · em hectares`;
  const first = acumulado[0].ano;
  const last = acumulado[acumulado.length - 1].ano;

  const period = first === last ? `${first}` : `${first} a ${last}`;

  return `${place} · em hectares, ${period}`;
};

/**
 * Card "Acumulado das áreas de Unidades de Conservação": a área somada das
 * UCs criadas até cada ano, um ponto por ano de criação, no eixo de tempo
 * (os vãos entre os anos ficam proporcionais). Ignora o filtro de Ano.
 *
 * @example <ConservacaoAcumuladoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const ConservacaoAcumuladoCard = ({
  data,
  place,
  ...status
}: ConservacaoCardProps) => {
  const chart = useSvgChart();

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={acumuladoSubtitle(data, place)}
      kind="line"
      actions={
        <ConservacaoCardActions
          title={TITLE}
          info={CONSERVACAO_CARD_INFO.acumulado}
          chart={chart}
        />
      }
    >
      <ProtoLineChart
        label={TITLE}
        categories={data.acumulado.map((item) => String(item.ano))}
        series={[
          {
            key: "acumulado",
            label: CONSERVACAO_ACUMULADO_LABEL,
            color: CONSERVACAO_COLORS.acumulado,
            values: data.acumulado.map((item) => item.areaHa),
          },
        ]}
        valueLabel={CONSERVACAO_ACUMULADO_LABEL}
        formatValue={(value) => `${formatHectares(value)} ha`}
        formatTick={formatAxis}
        timeAxis={timeAxisOf(data)}
        dotMarkers
        formatLastLabel={formatHectares}
        height={260}
        svgRef={chart.ref}
      />
    </ProtoCard>
  );
};
