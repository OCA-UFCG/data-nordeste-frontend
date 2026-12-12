"use client";

import type { CisternasCardProps } from "@/components/CisternasDashboard/cisternasCardProps";
import {
  CISTERNAS_CARD_INFO,
  CISTERNAS_CARD_TITLES,
  CISTERNAS_VALUE_LABEL,
} from "@/components/CisternasDashboard/cisternasTexts";
import { CISTERNAS_EVOLUCAO_COLOR } from "@/components/CisternasDashboard/cisternasTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { useElementWidth } from "@/components/ProtoPanel/useElementWidth";
import { COLUMN_NARROW_WIDTH } from "@/features/panels/columnChart";
import { formatNumberAxis, formatPessoas } from "@/features/panels/format";
import { describeYearSpans } from "@/features/panels/yearSpans";
import {
  cisternasEscala,
  type CisternasEscala,
} from "@/features/panels/cisternas/cisternasEscala";

const TITLE = CISTERNAS_CARD_TITLES.evolucao;

// WHY a regra vale para a área do gráfico, não para a tela: as colunas trocam
// para "1,16" abaixo de COLUMN_NARROW_WIDTH, e a unidade precisa estar no
// título e no subtítulo nessa mesma condição, senão o número some a unidade.
const isNarrowChart = (width: number): boolean =>
  width > 0 && width < COLUMN_NARROW_WIDTH;

const maxTotal = (serie: readonly { total: number }[]): number =>
  Math.max(0, ...serie.map((point) => point.total));

const SERIES = [
  {
    key: "total",
    label: CISTERNAS_VALUE_LABEL,
    color: CISTERNAS_EVOLUCAO_COLOR,
  },
];

// Subtítulo: "Nordeste · 2010 e 2020 a 2026". Sem anos na série, só o lugar.
const describeSubtitle = (place: string, anos: readonly number[]): string => {
  const periodo = describeYearSpans(anos);

  return periodo ? `${place} · ${periodo}` : place;
};

// Título do download: a unidade entra no nome da imagem junto com os números,
// porque a nota de unidade fica fora do SVG.
const describeMenuTitle = (escala: CisternasEscala, narrow: boolean): string =>
  narrow && escala.unidade ? `${TITLE} (${escala.unidade})` : TITLE;

// WHY: só os rótulos das colunas encurtam no celular ("1,16"); o eixo segue o
// formato compacto do desktop ("1,2 Mi") e a unidade vai na nota abaixo.
const labelFormatter = (escala: CisternasEscala, narrow: boolean) =>
  narrow ? escala.formatLabel : undefined;

// Nota centralizada abaixo do gráfico; sem unidade (valores na escala cheia),
// não há nota.
const NoteBelow = ({ nota }: { nota: string | null }) =>
  nota ? (
    <p className="mt-2 text-center text-[11px] text-grey-800">{nota}</p>
  ) : null;

/**
 * Card da evolução do número acumulado de cisternas: uma coluna por ano da
 * série, com o número escrito acima de cada coluna, como no Figma.
 *
 * @example <CisternasEvolucaoCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const CisternasEvolucaoCard = ({
  data,
  place,
  ...status
}: CisternasCardProps) => {
  const chart = useSvgChart();
  const { ref, width } = useElementWidth();
  const anos = data.serie.map((point) => point.ano);
  const escala = cisternasEscala(maxTotal(data.serie));
  const narrow = isNarrowChart(width);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={describeSubtitle(place, anos)}
      kind="line"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={CISTERNAS_CARD_INFO.evolucao} />
          <ProtoCardMenu
            title={describeMenuTitle(escala, narrow)}
            chart={chart}
          />
        </>
      }
    >
      <div ref={ref}>
        <ProtoColumnChart
          label={TITLE}
          groups={data.serie.map((point) => ({
            label: String(point.ano),
            values: [point.total],
          }))}
          series={SERIES}
          valueLabel={CISTERNAS_VALUE_LABEL}
          formatValue={formatPessoas}
          formatLabel={labelFormatter(escala, narrow)}
          formatTick={formatNumberAxis}
          showValues
          showGrid={false}
          height={250}
          svgRef={chart.ref}
        />
        {narrow ? <NoteBelow nota={escala.nota} /> : null}
      </div>
    </ProtoCard>
  );
};
