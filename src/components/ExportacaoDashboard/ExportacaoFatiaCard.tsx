"use client";

import type { ExportacaoCardProps } from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import {
  EXPORTACAO_ANO_COLORS,
  EXPORTACAO_ANO_FALLBACK,
} from "@/components/ExportacaoDashboard/exportacaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoStackedHBarChart } from "@/components/ProtoPanel/ProtoStackedHBarChart";
import { MESES } from "@/features/panels/periodoMensal";
import { formatPercent } from "@/features/panels/format";
import { describeYearSpans } from "@/features/panels/yearSpans";

const TITLE = EXPORTACAO_CARD_TITLES.fatia;

// Nomes dos estados por extenso ("Rio Grande do Norte"): 128 px no desktop.
const LABEL_WIDTH = { wide: 128, narrow: 104 };

const formatParte = (value: number) => formatPercent(value, 2);

const anoSeries = (anos: readonly number[]) =>
  anos.map((ano) => ({
    key: String(ano),
    label: String(ano),
    ...(EXPORTACAO_ANO_COLORS[ano] ?? EXPORTACAO_ANO_FALLBACK),
  }));

/**
 * Card "Fatia de mercado dos estados" (aba Mercado): uma barra por estado,
 * dividida pelos anos, com a parte do estado no total da área em cada ano
 * escrita no trecho. No celular, o gráfico mantém a largura e rola de lado
 * ("Arraste para o lado para ver todos os anos", do Figma).
 *
 * @example <ExportacaoFatiaCard data={panel} place="Nordeste" periodo="agosto de 2026" state="ok" onRetry={retry} />
 */
export const ExportacaoFatiaCard = ({
  data,
  place,
  state,
  onRetry,
}: ExportacaoCardProps) => {
  const chart = useSvgChart();
  const { anosFatia } = data.mercado;
  const fatias = data.mercado.fatias ?? [];
  const anos = describeYearSpans(anosFatia);
  const mes = MESES[data.filters.mes - 1];

  return (
    <ProtoCard
      state={state}
      onRetry={onRetry}
      title={TITLE}
      subtitle={`${place} · ${anos} · ${mes}`}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={protoInfoContent(EXPORTACAO_INFO.fatia)}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      <p className="mb-2 hidden text-xs text-grey-800 max-[700px]:block">
        Arraste para o lado para ver todos os anos.
      </p>
      <div className="overflow-x-auto overscroll-x-contain">
        <div className="min-w-[620px]">
          <ProtoStackedHBarChart
            label={TITLE}
            rows={fatias.map((estado) => ({
              label: estado.nome,
              values: Object.fromEntries(
                anosFatia.map((ano) => [String(ano), estado.partes[ano] ?? 0]),
              ),
            }))}
            series={anoSeries(anosFatia)}
            formatValue={formatParte}
            formatTick={(value) => formatPercent(value, 0)}
            segmentLabel={formatParte}
            normalize
            labelWidth={LABEL_WIDTH}
            svgRef={chart.ref}
          />
        </div>
      </div>
    </ProtoCard>
  );
};
