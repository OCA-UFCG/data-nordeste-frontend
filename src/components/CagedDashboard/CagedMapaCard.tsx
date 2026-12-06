"use client";

import { useMemo } from "react";
import {
  CAGED_CARD_TITLES,
  CAGED_INFO,
  CAGED_SOURCE,
  CAGED_VALUE_LABEL,
} from "@/components/CagedDashboard/cagedTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { CagedMunicipio } from "@/features/panels/caged/cagedDemografia";
import type { CagedFilters } from "@/features/panels/caged/cagedFilters";
import { CAGED_MAP_CLASSES } from "@/features/panels/caged/cagedMapClasses";
import { formatNumber } from "@/features/panels/format";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = CAGED_CARD_TITLES.mapa;

const MAP_LABEL = "Mapa do saldo de empregos por município";

const formatValue = (value: number) => formatNumber(value);

// Saldo soma: o hover por estado é a soma dos municípios dele.
const somaPorUf = (municipios: readonly CagedMunicipio[]) =>
  municipios.reduce(
    (somas, { uf, saldo }) => somas.set(uf, (somas.get(uf) ?? 0) + saldo),
    new Map<string, number>(),
  );

// PERF: Maps memorizados — o PanelMap refaz a malha quando os `values` mudam
// de identidade, e os municípios só mudam numa nova carga.
const useCagedMapProps = (
  municipios: readonly CagedMunicipio[],
  selection: CagedFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(municipios.map((item) => [item.code, item.saldo])),
    [municipios],
  );
  const stateValues = useMemo(() => somaPorUf(municipios), [municipios]);

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue,
    valueLabel: CAGED_VALUE_LABEL,
    label: MAP_LABEL,
    values,
    stateValues,
    classes: CAGED_MAP_CLASSES,
  };
};

/**
 * Card do mapa municipal (aba Demografia): cada município na cor da faixa do
 * saldo de empregos no mês. Aproximar ou clicar no mapa troca Estado e
 * Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <CagedMapaCard municipios={panel.demografia.municipios} periodo="agosto de 2026" selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const CagedMapaCard = ({
  municipios,
  periodo,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: {
  municipios: readonly CagedMunicipio[];
  periodo: string;
  selection: CagedFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  state: ProtoCardState;
  onRetry: () => void;
}) => {
  const mapProps = useCagedMapProps(municipios, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${periodo}`}
      info={CAGED_INFO.mapa}
      source={CAGED_SOURCE}
      posterName="saldo de empregos por município"
      mapProps={mapProps}
      state={state}
      onRetry={onRetry}
    />
  );
};
