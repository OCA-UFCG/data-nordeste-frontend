"use client";

import { useMemo } from "react";
import type { LixoCardProps } from "@/components/LixoDashboard/lixoCardProps";
import {
  LIXO_CARD_TITLES,
  LIXO_COLETA_LABEL,
  LIXO_INFO,
  LIXO_MAP_LABEL,
  LIXO_SOURCE,
} from "@/components/LixoDashboard/lixoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { formatPercent } from "@/features/panels/format";
import { LIXO_MAP_CLASSES } from "@/features/panels/lixo/lixoMapClasses";
import type { LixoPanelData } from "@/features/panels/lixo/lixoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = LIXO_CARD_TITLES.mapa;

const formatShare = (value: number) => formatPercent(value);

// PERF: Maps memorizados — o PanelMap refaz a malha quando os `values` mudam
// de identidade, e os municípios só mudam numa nova carga. Percentual não se
// soma, então o hover por estado usa `stateValues` (somas do estado).
const useLixoMapProps = (
  data: LixoPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.code, item.percentual])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.sigla, item.percentual])),
    [data.estados],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatShare,
    valueLabel: LIXO_COLETA_LABEL,
    label: LIXO_MAP_LABEL,
    values,
    stateValues,
    classes: LIXO_MAP_CLASSES,
  };
};

/**
 * Card "Percentual de domicílios com coleta de lixo": cada município na cor
 * da classe do seu percentual (coletado no domicílio ou caçamba). Aproximar
 * ou clicar no mapa troca Estado e Município no filtro do painel, pelo mesmo
 * caminho da barra.
 *
 * @example <LixoMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const LixoMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<LixoCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = useLixoMapProps(data, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
      info={LIXO_INFO.mapa}
      source={LIXO_SOURCE}
      posterName={TITLE.toLowerCase()}
      mapProps={mapProps}
      boxClassName={PROTO_MAP_FILL_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
