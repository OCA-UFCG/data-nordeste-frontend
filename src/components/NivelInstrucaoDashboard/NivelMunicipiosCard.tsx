"use client";

import { useMemo } from "react";
import type { NivelGeralCardProps } from "@/components/NivelInstrucaoDashboard/nivelGeralCardProps";
import { NIVEL_GERAL_INFO } from "@/components/NivelInstrucaoDashboard/nivelGeralInfo";
import {
  NIVEL_GERAL_CARD_TITLES,
  NIVEL_INSTRUCAO_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_COLORS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoStackedBarList,
  type StackedBarRow,
  type StackedBarSeries,
} from "@/components/ProtoPanel/ProtoStackedBarList";
import { formatNumber } from "@/features/panels/format";
import type { NivelMunicipio } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import { NIVEIS } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = NIVEL_GERAL_CARD_TITLES.municipios;

// O % dentro do trecho a partir de 9%, como no protótipo e no Figma: com
// quatro níveis, o padrão de 12% apagaria o "11%" de Recife e de Aracaju.
const MIN_LABELED_SHARE = 9;

const SERIES: StackedBarSeries[] = NIVEIS.map(({ key, label }) => ({
  key,
  label,
  ...NIVEL_COLORS[key],
}));

// `niveis` são contagens; a barra calcula a parte de cada nível.
const toRows = (porMunicipio: NivelMunicipio[]): StackedBarRow[] =>
  porMunicipio.map(({ cdMun, nome, niveis }) => ({
    id: cdMun,
    label: nome,
    values: NIVEIS.map(({ key }) => niveis[key]),
  }));

const formatAdultos = (value: number) => formatNumber(value);

/**
 * Card "Adultos por município e nível de instrução": para cada município do
 * recorte, do que tem mais adultos para o que tem menos, a divisão dos
 * adultos pelos níveis em barras de 100%. A lista (até ~1.800 municípios)
 * entra aos poucos com a rolagem (`useProgressiveRows`, dentro da
 * `ProtoStackedBarList`).
 *
 * @example <NivelMunicipiosCard data={geral} place="Nordeste" state="ok" onRetry={retry} />
 */
export const NivelMunicipiosCard = ({
  data,
  place,
  ...status
}: NivelGeralCardProps) => {
  const rows = useMemo(() => toRows(data.porMunicipio), [data.porMunicipio]);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={withYear(place, data.filters.ano)}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={NIVEL_GERAL_INFO.municipios} />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <ProtoStackedBarList
        label="Municípios"
        series={SERIES}
        rows={rows}
        valueLabel={NIVEL_INSTRUCAO_VALUE_LABEL}
        formatValue={formatAdultos}
        minLabeledShare={MIN_LABELED_SHARE}
        segmentDigits={0}
        segmentAlign="start"
      />
    </ProtoCard>
  );
};
