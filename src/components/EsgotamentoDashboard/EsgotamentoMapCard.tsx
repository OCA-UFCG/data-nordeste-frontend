"use client";

import { useMemo } from "react";
import type { EsgotamentoCardProps } from "@/components/EsgotamentoDashboard/esgotamentoCardProps";
import {
  ESGOTAMENTO_CARD_INFO,
  ESGOTAMENTO_CARD_SOURCE,
  ESGOTAMENTO_CARD_TITLES,
  ESGOTAMENTO_REDE_LABEL,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import { ESGOTAMENTO_MAP_CLASSES } from "@/features/panels/esgotamento/esgotamentoClasses";
import type { EsgotamentoPanelData } from "@/features/panels/esgotamento/esgotamentoPanel";
import { formatPercent } from "@/features/panels/format";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = ESGOTAMENTO_CARD_TITLES.map;

// Os números saem de todos os municípios e estados da área (`data.mapa`,
// `data.estados`): só mudam com Área e Ano, não com o zoom. Percentual não se
// soma, então o hover por estado usa `stateValues`.
const useEsgotamentoMapProps = (
  data: EsgotamentoPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.redePct])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.uf, item.redePct])),
    [data.estados],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatPercent,
    valueLabel: ESGOTAMENTO_REDE_LABEL,
    label: `Mapa do ${TITLE.toLowerCase()}`,
    values,
    stateValues,
    classes: ESGOTAMENTO_MAP_CLASSES,
  };
};

/**
 * Card "Percentual de domicílios conectados à rede geral ou pluvial": cada
 * município na cor da sua classe. Aproximar ou clicar no mapa troca Estado e
 * Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <EsgotamentoMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const EsgotamentoMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<EsgotamentoCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => (
  <ProtoValuesMapCard
    title={TITLE}
    subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
    info={ESGOTAMENTO_CARD_INFO.map}
    source={ESGOTAMENTO_CARD_SOURCE}
    posterName="percentual de domicílios conectados à rede geral ou pluvial"
    mapProps={useEsgotamentoMapProps(data, selection, onFiltersChange)}
    state={state}
    onRetry={onRetry}
  />
);
