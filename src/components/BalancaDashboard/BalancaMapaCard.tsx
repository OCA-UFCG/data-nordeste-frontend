"use client";

import { useMemo } from "react";
import {
  BALANCA_CARD_TITLES,
  BALANCA_INFO,
  BALANCA_SERIES_LABELS,
  BALANCA_SOURCE,
} from "@/components/BalancaDashboard/balancaTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { BalancaFilters } from "@/features/panels/balanca/balancaFilters";
import type { BalancaMunicipio } from "@/features/panels/balanca/balancaPanel";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import { EXPORTACAO_MAP_CLASSES } from "@/features/panels/exportacao/exportacaoMapClasses";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const TITLE = BALANCA_CARD_TITLES.mapa;

const MAP_LABEL = "Mapa da corrente comercial por município";

const formatValue = (value: number) => formatDolares(value);

// Dinheiro soma: o hover por estado é a soma dos municípios dele.
const somaPorUf = (municipios: readonly BalancaMunicipio[]) =>
  municipios.reduce(
    (somas, { uf, corrente }) => somas.set(uf, (somas.get(uf) ?? 0) + corrente),
    new Map<string, number>(),
  );

// PERF: Maps memorizados — o PanelMap refaz a malha quando os `values` mudam
// de identidade, e os municípios só mudam numa nova carga.
const useBalancaMapProps = (
  municipios: readonly BalancaMunicipio[],
  selection: BalancaFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(municipios.map((item) => [item.code, item.corrente])),
    [municipios],
  );
  const stateValues = useMemo(() => somaPorUf(municipios), [municipios]);

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue,
    valueLabel: BALANCA_SERIES_LABELS.corrente,
    label: MAP_LABEL,
    values,
    stateValues,

    // As mesmas faixas e cores do mapa da exportação (as do protótipo).
    classes: EXPORTACAO_MAP_CLASSES,
  };
};

/**
 * Mapa municipal da corrente comercial no mês: cada município na cor da faixa
 * da soma do que exportou e importou. Aproximar ou clicar troca Estado e
 * Município no filtro, pelo mesmo caminho da barra.
 *
 * @example <BalancaMapaCard municipios={panel.mapa} subtitle="Municípios · Nordeste · agosto de 2026" selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const BalancaMapaCard = ({
  municipios,
  subtitle,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: {
  municipios: readonly BalancaMunicipio[];
  subtitle: string;
  selection: BalancaFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  state: ProtoCardState;
  onRetry: () => void;
}) => {
  const mapProps = useBalancaMapProps(municipios, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={subtitle}
      info={BALANCA_INFO.mapa}
      source={BALANCA_SOURCE}
      posterName="corrente comercial"
      mapProps={mapProps}
      state={state}
      onRetry={onRetry}
    />
  );
};
