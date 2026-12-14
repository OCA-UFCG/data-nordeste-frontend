"use client";

import type { Ref } from "react";
import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NIVEL_ETAPA_INFO } from "@/components/NivelInstrucaoDashboard/nivelEtapaInfo";
import { NivelSemEtapaNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import {
  NIVEL_CORIDADE_SUBTITLE,
  NIVEL_ETAPA_TEXTS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_CORIDADE_COLUMNS,
  NIVEL_RACA_COLORS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatPercent } from "@/features/panels/format";
import {
  hasNivelCorIdadeShares,
  NIVEL_RACAS,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { withYear } from "@/features/panels/territorialFilters";

// Uma série por cor ou raça, na ordem de NIVEL_RACAS: a mesma de `shares`.
const SERIES = NIVEL_RACAS.map((raca) => ({
  key: raca,
  label: raca,
  color: NIVEL_RACA_COLORS[raca],
}));

/**
 * Colunas do gráfico: uma por faixa etária, com a parte (%) de cada cor ou
 * raça. `null` (cor sem ninguém do nível no recorte) fica sem coluna.
 * INTENTIONAL: o rótulo curto ("30 a 39", "60 ou +") vale no eixo e no
 * tooltip, em qualquer largura, como no Figma (pedido de 07/12/2026).
 *
 * @example nivelCorIdadeGroups(superior)[4].label // "60 ou +"
 */
export const nivelCorIdadeGroups = ({
  corIdade,
}: NivelEtapaData): ColumnGroup[] =>
  corIdade.map((row) => ({
    label: row.short,
    values: row.shares,
  }));

const formatTick = (value: number) => formatPercent(value, 0);

const CorIdadeChart = ({
  nivel,
  data,
  fill,
  svgRef,
}: {
  nivel: NivelKey;
  data: NivelEtapaData;
  fill: boolean;
  svgRef: Ref<SVGSVGElement>;
}) => (
  <ProtoColumnChart
    showGrid={false}
    legendPosition="bottom"
    label={NIVEL_ETAPA_TEXTS[nivel].corIdade}
    groups={nivelCorIdadeGroups(data)}
    series={SERIES}
    valueLabel={NIVEL_ETAPA_TEXTS[nivel].valueLabel}
    formatValue={formatPercent}
    formatTick={formatTick}
    look={NIVEL_CORIDADE_COLUMNS.look}
    height={NIVEL_CORIDADE_COLUMNS.height}
    fill={fill}
    svgRef={svgRef}
  />
);

/**
 * Card "Adultos … por faixa etária e por cor ou raça" da etapa: para cada cor ou raça,
 * como os adultos com o nível se dividem entre as faixas (as colunas de uma
 * cor somam 100%), com a legenda que esconde grupos.
 * INTENTIONAL: recorte sem ninguém com o nível (ninguém com superior completo
 * em Roteiro (AL) em 2000) tem todas as partes null; o card avisa em vez de
 * desenhar só os eixos.
 * `fill`: sozinho na coluna ao lado do mapa (sem as áreas), o gráfico estica
 * até a altura do mapa, como no Figma das etapas do meio.
 *
 * @example <NivelCorIdadeCard nivel="sup" data={superior} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelCorIdadeCard = ({
  nivel,
  data,
  place,
  fill = false,
  ...status
}: NivelEtapaCardProps & { fill?: boolean }) => {
  const chart = useSvgChart();
  const placeYear = withYear(place, data.filters.ano);
  const title = NIVEL_ETAPA_TEXTS[nivel].corIdade;

  return (
    <ProtoCard
      {...status}
      title={title}
      subtitle={`${placeYear} · ${NIVEL_CORIDADE_SUBTITLE}`}
      kind="line"
      bodyClassName={fill ? "flex flex-col" : undefined}
      actions={
        <>
          <ProtoCardInfo
            title={title}
            text={protoInfoContent(NIVEL_ETAPA_INFO[nivel].corIdade)}
          />
          <ProtoCardMenu title={title} chart={chart} />
        </>
      }
    >
      {hasNivelCorIdadeShares(data.corIdade) ? (
        <CorIdadeChart
          nivel={nivel}
          data={data}
          fill={fill}
          svgRef={chart.ref}
        />
      ) : (
        <NivelSemEtapaNotice nivel={nivel} placeYear={placeYear} />
      )}
    </ProtoCard>
  );
};
