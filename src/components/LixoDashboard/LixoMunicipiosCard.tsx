"use client";

import { useMemo } from "react";
import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import {
  LIXO_CARD_TITLES,
  LIXO_INFO,
  LIXO_VALUE_LABEL,
} from "@/components/LixoDashboard/lixoTexts";
import { LIXO_DESTINO_COLORS } from "@/components/LixoDashboard/lixoTheme";
import { ProtoCard } from "@/components/ProtoPanel/ProtoCard";
import { ProtoCardInfo } from "@/components/ProtoPanel/ProtoCardInfo";
import { ProtoCardMenu } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  ProtoStackedBarList,
  type StackedBarRow,
  type StackedBarSeries,
} from "@/components/ProtoPanel/ProtoStackedBarList";
import { formatNumber } from "@/features/panels/format";
import type { LixoMunicipio } from "@/features/panels/lixo/lixoPanel";
import { LIXO_DESTINOS } from "@/features/panels/lixo/lixoRows";
import { withYear } from "@/features/panels/territorialFilters";

const TITLE = LIXO_CARD_TITLES.municipios;

const SERIES: StackedBarSeries[] = LIXO_DESTINOS.map(({ key, label }) => ({
  key,
  label,
  ...LIXO_DESTINO_COLORS[key],
}));

const toRows = (municipios: LixoMunicipio[]): StackedBarRow[] =>
  municipios.map(({ code, name, destinos }) => ({
    id: code,
    label: name,
    values: LIXO_DESTINOS.map(({ key }) => destinos[key]),
  }));

const formatDomicilios = (value: number) => formatNumber(value);

const countHint = (count: number) =>
  `${formatNumber(count)} município${count > 1 ? "s" : ""}${count > 10 ? " · role a lista para ver mais" : ""}.`;

/**
 * Card "Destino do lixo em cada município": para cada município do recorte,
 * do que tem mais domicílios para o que tem menos, a divisão dos domicílios
 * pelo destino do lixo em barras de 100%.
 *
 * @example <LixoMunicipiosCard data={panel} place="Nordeste" state="ok" onRetry={retry} />
 */
export const LixoMunicipiosCard = ({
  data,
  place,
  ...status
}: LixoCardProps) => {
  const rows = useMemo(() => toRows(data.porMunicipio), [data.porMunicipio]);

  return (
    <ProtoCard
      {...status}
      title={TITLE}
      subtitle={`Municípios · ${withYear(place, data.filters.ano)}`}
      kind="rank"
      actions={
        <>
          <ProtoCardInfo title={TITLE} text={LIXO_INFO.municipios} />
          <ProtoCardMenu title={TITLE} />
        </>
      }
    >
      <ProtoStackedBarList
        label="Municípios"
        series={SERIES}
        rows={rows}
        valueLabel={LIXO_VALUE_LABEL}
        formatValue={formatDomicilios}
      />
      {rows.length > 1 ? (
        <p className="mt-2 text-xs text-grey-800">{countHint(rows.length)}</p>
      ) : null}
    </ProtoCard>
  );
};
