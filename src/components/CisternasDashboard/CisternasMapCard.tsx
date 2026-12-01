"use client";

import { useMemo } from "react";
import type { CisternasCardProps } from "@/components/CisternasDashboard/cisternasCardProps";
import {
  CISTERNAS_CARD_INFO,
  CISTERNAS_CARD_MOBILE_TITLES,
  CISTERNAS_CARD_SOURCE,
  CISTERNAS_CARD_TITLES,
  CISTERNAS_VALUE_LABEL,
} from "@/components/CisternasDashboard/cisternasTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { formatPessoas } from "@/features/panels/format";
import { CISTERNAS_MAP_CLASSES } from "@/features/panels/cisternas/cisternasClasses";
import type { CisternasPanelData } from "@/features/panels/cisternas/cisternasPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = CISTERNAS_CARD_TITLES.map;
const MOBILE_TITLE = CISTERNAS_CARD_MOBILE_TITLES.map;

// Figma mobile: caixa do mapa de 311 × 320, em vez dos 400 px do PROTO_MAP_FILL_CLASS.
const MOBILE_BOX_CLASS = `${PROTO_MAP_FILL_CLASS} max-[700px]:h-[320px]`;

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// Área e Ano, não com o zoom. Contagens se somam, então o hover por estado
// soma os municípios (sem `stateValues`), como na Saúde.
const useCisternasMapProps = (
  data: CisternasPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.total])),
    [data.mapa],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatPessoas,
    valueLabel: CISTERNAS_VALUE_LABEL,
    label: `Mapa de ${TITLE.toLowerCase()}`,
    values,
    classes: CISTERNAS_MAP_CLASSES,

    // Figma "Novos painéis": o Cisternas usa o mapa chapado; os outros painéis
    // seguem com o basemap.
    variant: "flat",
  };
};

/**
 * Card "Cisternas entregues": cada município na cor da faixa do seu total.
 * Aproximar ou clicar no mapa troca Estado e Município no filtro do painel. O
 * mapa preenche a altura da coluna ao lado (`PROTO_MAP_FILL_CLASS`).
 *
 * @example <CisternasMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const CisternasMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<CisternasCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = useCisternasMapProps(data, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      mobileTitle={MOBILE_TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
      info={CISTERNAS_CARD_INFO.map}
      source={CISTERNAS_CARD_SOURCE}
      posterName="número de cisternas entregues"
      mapProps={mapProps}
      boxClassName={MOBILE_BOX_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
