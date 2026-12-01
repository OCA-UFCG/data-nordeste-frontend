"use client";

import { useMemo } from "react";
import type { QuilombolaCardProps } from "@/components/QuilombolaDashboard/quilombolaCardProps";
import {
  QUILOMBOLA_CARD_INFO,
  QUILOMBOLA_CARD_SOURCE,
  QUILOMBOLA_CARD_TITLES,
  QUILOMBOLA_SHARE_LABEL,
} from "@/components/QuilombolaDashboard/quilombolaTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { formatPercent } from "@/features/panels/format";
import { QUILOMBOLA_MAP_CLASSES } from "@/features/panels/quilombola/quilombolaClasses";
import type { QuilombolaPanelData } from "@/features/panels/quilombola/quilombolaPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = QUILOMBOLA_CARD_TITLES.map;

const formatShare = (value: number) => formatPercent(value, 2);

// Os números saem de todos os municípios e estados da área (`data.mapa`,
// `data.estados`): só mudam com Área e Ano, não com o zoom. Percentual não se
// soma, então o hover por estado usa `stateValues`.
const useQuilombolaMapProps = (
  data: QuilombolaPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.percentual])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.uf, item.percentual])),
    [data.estados],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatShare,
    valueLabel: QUILOMBOLA_SHARE_LABEL,
    label: `Mapa da ${TITLE.toLowerCase()}`,
    values,
    stateValues,
    classes: QUILOMBOLA_MAP_CLASSES,
  };
};

/**
 * Card "Porcentagem sobre a população geral": cada município na cor da
 * classe do seu percentual de pessoas quilombolas. Aproximar ou clicar no
 * mapa troca Estado e Município no filtro do painel, pelo mesmo caminho da
 * barra.
 *
 * @example <QuilombolaMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const QuilombolaMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<QuilombolaCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = useQuilombolaMapProps(data, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
      info={QUILOMBOLA_CARD_INFO.map}
      source={QUILOMBOLA_CARD_SOURCE}
      posterName="percentual de pessoas quilombolas"
      mapProps={mapProps}
      boxClassName={PROTO_MAP_FILL_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
