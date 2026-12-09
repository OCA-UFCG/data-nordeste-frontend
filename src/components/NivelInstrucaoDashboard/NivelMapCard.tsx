"use client";

import { useMemo } from "react";
import {
  NIVEL_INSTRUCAO_CARD_SOURCE,
  NIVEL_SUPERIOR_CARD_INFO,
  NIVEL_SUPERIOR_CARD_TITLES,
  NIVEL_SUPERIOR_VALUE_LABEL,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import type { NivelSuperiorCardProps } from "@/components/NivelInstrucaoDashboard/nivelSuperiorCardProps";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { formatPercent } from "@/features/panels/format";
import { NIVEL_SUPERIOR_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = NIVEL_SUPERIOR_CARD_TITLES.map;

// Os números saem de todos os municípios e estados da área (`data.mapa`,
// `data.estados`): só mudam com Área e Ano, não com o zoom. Percentual não se
// soma, então o hover por estado usa `stateValues`. O `pct` já chega com uma
// casa, a mesma que decide a classe.
const useNivelMapProps = (
  data: NivelInstrucaoSuperiorData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(data.mapa.map((item) => [item.cdMun, item.pct])),
    [data.mapa],
  );
  const stateValues = useMemo(
    () => new Map(data.estados.map((item) => [item.uf, item.pct])),
    [data.estados],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatPercent,
    valueLabel: NIVEL_SUPERIOR_VALUE_LABEL,
    label: `Mapa do ${TITLE.toLowerCase()} por município`,
    values,
    stateValues,
    classes: NIVEL_SUPERIOR_MAP_CLASSES,
  };
};

/**
 * Card "Percentual de adultos com ensino superior completo": cada município
 * na cor da sua classe. Aproximar ou clicar no mapa troca Estado e Município
 * no filtro do painel, pelo mesmo caminho da barra de filtros. A caixa do
 * mapa estica até a altura da coluna ao lado (`PROTO_MAP_FILL_CLASS`), como
 * no Figma, em vez dos 480 px fixos que deixavam um vão embaixo.
 *
 * @example <NivelMapCard data={superior} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const NivelMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<NivelSuperiorCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => (
  <ProtoValuesMapCard
    title={TITLE}
    subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
    info={NIVEL_SUPERIOR_CARD_INFO.map}
    source={NIVEL_INSTRUCAO_CARD_SOURCE}
    posterName="percentual de adultos com ensino superior completo"
    mapProps={useNivelMapProps(data, selection, onFiltersChange)}
    boxClassName={PROTO_MAP_FILL_CLASS}
    state={state}
    onRetry={onRetry}
  />
);
