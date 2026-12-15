"use client";

import { useCallback, useMemo } from "react";
import { IDHM_MAP_INFO } from "@/components/IdhmDashboard/idhmInfo";
import {
  IDHM_CARD_SOURCE,
  IDHM_CARD_TITLES,
  IDHM_VALUE_LABEL,
} from "@/components/IdhmDashboard/idhmTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import { IDHM_CLASSES } from "@/features/panels/idhm/idhmClasses";
import { formatIdhm } from "@/features/panels/idhm/idhmFormat";
import type { IdhmPanelData } from "@/features/panels/idhm/idhmPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";

const TITLE = IDHM_CARD_TITLES.map;

// Mapa do protótipo até 540 px de altura (`body.idhm #c-map .map-box svg`).
const MAP_BOX_CLASS = "h-[540px] rounded-[8px] max-[1000px]:h-[400px]";

// IMPORTANT: o IDH não se soma nem tem média territorial (PR #403). O mapa
// vazio por estado faz o hover do estado não mostrar a soma dos municípios.
const NO_STATE_VALUES: ReadonlyMap<string, number> = new Map();

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// o Ano, não com o zoom.
const useIdhmMapProps = (
  data: IdhmPanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.idhm])),
    [data.mapa],
  );

  // INTENTIONAL: Estado e Município são obrigatórios aqui. Afastar o zoom até
  // o estado ou a área não limpa o município (o servidor voltaria à capital e
  // o mapa reenquadraria sozinho); só aproximar ou clicar em outro município
  // troca o filtro.
  const pickMunicipio = useCallback(
    (next: TerritorialFilters) => {
      if (next.mun?.length) onFiltersChange(next);
    },
    [onFiltersChange],
  );

  return {
    ...usePanelMapFilters(selection, pickMunicipio),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatIdhm,
    valueLabel: IDHM_VALUE_LABEL,
    label: "Mapa do IDHM por município",
    values,
    stateValues: NO_STATE_VALUES,
    classes: IDHM_CLASSES,

    // Feedback dos painéis (12/2026, aba IDHM, mapa item 1): os municípios
    // fora do escolhido ficam cinza, sem ladrilhos. A revisão pediu de volta
    // as contagens da legenda e o zoom no card (14/12/2026).
    variant: "flat",
    flatLegendCounts: true,
    flatCardZoom: true,
  };
};

/**
 * Card "IDHM": cada município da área na cor da sua faixa de
 * desenvolvimento, com o zoom no município escolhido. Clicar no mapa troca
 * Estado e Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <IdhmMapCard data={panel} place="Recife (PE)" selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const IdhmMapCard = ({
  data,
  place,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: {
  data: IdhmPanelData;
  place: string;
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
  state: ProtoCardState;
  onRetry: () => void;
}) => {
  const mapProps = useIdhmMapProps(data, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Município · ${place} · ${selection.ano}`}
      info={IDHM_MAP_INFO}
      source={IDHM_CARD_SOURCE}
      posterName="IDHM"
      mapProps={mapProps}
      boxClassName={MAP_BOX_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
