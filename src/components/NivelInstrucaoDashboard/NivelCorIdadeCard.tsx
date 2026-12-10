"use client";

import type { Ref } from "react";
import { NivelSemSuperiorNotice } from "@/components/NivelInstrucaoDashboard/NivelEmptyNotice";
import {
  NIVEL_CORIDADE_SUBTITLE,
  NIVEL_SUPERIOR_CARD_INFO,
  NIVEL_SUPERIOR_CARD_TITLES,
  NIVEL_SUPERIOR_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import {
  NIVEL_CORIDADE_COLUMNS,
  NIVEL_RACA_COLORS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import type { NivelSuperiorCardProps } from "@/components/NivelInstrucaoDashboard/nivelSuperiorCardProps";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import {
  ProtoCardMenu,
  useSvgChart,
} from "@/components/ProtoPanel/ProtoCardMenu";
import { ProtoColumnChart } from "@/components/ProtoPanel/ProtoColumnChart";
import type { ColumnGroup } from "@/features/panels/columnChart";
import { formatPercent } from "@/features/panels/format";
import {
  hasNivelCorIdadeShares,
  NIVEL_RACAS,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = NIVEL_SUPERIOR_CARD_TITLES.corIdade;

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
}: NivelInstrucaoSuperiorData): ColumnGroup[] =>
  corIdade.map((row) => ({
    label: row.short,
    values: row.shares,
  }));

const formatTick = (value: number) => formatPercent(value, 0);

const CorIdadeChart = ({
  data,
  svgRef,
}: {
  data: NivelInstrucaoSuperiorData;
  svgRef: Ref<SVGSVGElement>;
}) => (
  <ProtoColumnChart
    showGrid={false}
    legendPosition="bottom"
    label={TITLE}
    groups={nivelCorIdadeGroups(data)}
    series={SERIES}
    valueLabel={NIVEL_SUPERIOR_VALUE_LABEL}
    formatValue={formatPercent}
    formatTick={formatTick}
    look={NIVEL_CORIDADE_COLUMNS.look}
    height={NIVEL_CORIDADE_COLUMNS.height}
    svgRef={svgRef}
  />
);

/**
 * Card "Adultos com ensino superior completo por faixa etária e raça": para
 * cada cor ou raça, como os adultos com o nível se dividem entre as faixas
 * (as colunas de uma cor somam 100%), com a legenda que esconde grupos.
 * INTENTIONAL: recorte sem ninguém com superior completo (Roteiro (AL) em
 * 2000) tem todas as partes null; o card avisa em vez de desenhar só os eixos.
 *
 * @example <NivelCorIdadeCard data={superior} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelCorIdadeCard = ({
  data,
  place,
  ...status
}: NivelSuperiorCardProps) => {
  const chart = useSvgChart();
  const placeYear = withYear(place, data.filters.ano);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`${placeYear} · ${NIVEL_CORIDADE_SUBTITLE}`}
      kind="line"
      actions={
        <>
          <ProtoCardInfo
            title={TITLE}
            text={NIVEL_SUPERIOR_CARD_INFO.corIdade}
          />
          <ProtoCardMenu title={TITLE} chart={chart} />
        </>
      }
    >
      {hasNivelCorIdadeShares(data.corIdade) ? (
        <CorIdadeChart data={data} svgRef={chart.ref} />
      ) : (
        <NivelSemSuperiorNotice placeYear={placeYear} />
      )}
    </ProtoCard>
  );
};
