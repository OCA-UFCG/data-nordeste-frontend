"use client";

import { useMemo } from "react";
import type { NivelEtapaCardProps } from "@/components/NivelInstrucaoDashboard/nivelEtapaCardProps";
import { NIVEL_ETAPA_INFO } from "@/components/NivelInstrucaoDashboard/nivelEtapaInfo";
import {
  NIVEL_ETAPA_TEXTS,
  NIVEL_INSTRUCAO_CARD_SOURCE,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { formatPercent } from "@/features/panels/format";
import { NIVEL_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelKey } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

// Os números saem de todos os municípios e estados da área (`data.mapa`,
// `data.estados`): só mudam com Área e Ano, não com o zoom. Percentual não se
// soma, então o hover por estado usa `stateValues`. O `pct` já chega com uma
// casa, a mesma que decide a classe.
const useNivelMapProps = (
  nivel: NivelKey,
  data: NivelEtapaData,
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
    valueLabel: NIVEL_ETAPA_TEXTS[nivel].valueLabel,
    label: `Mapa do ${NIVEL_ETAPA_TEXTS[nivel].map.toLowerCase()} por município`,
    values,
    stateValues,
    classes: NIVEL_MAP_CLASSES[nivel],
  };
};

/**
 * Card "Percentual de adultos …" da etapa: cada município na cor da sua
 * classe. Aproximar ou clicar no mapa troca Estado e Município no filtro do
 * painel, pelo mesmo caminho da barra de filtros. A caixa do mapa estica até
 * a altura da coluna ao lado (`PROTO_MAP_FILL_CLASS`), como no Figma, em vez
 * dos 480 px fixos que deixavam um vão embaixo.
 *
 * @example <NivelMapCard nivel="medio" data={medio} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const NivelMapCard = ({
  nivel,
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<NivelEtapaCardProps, "nivel" | "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => (
  <ProtoValuesMapCard
    title={NIVEL_ETAPA_TEXTS[nivel].map}
    subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
    info={protoInfoContent(NIVEL_ETAPA_INFO[nivel].map)}
    source={NIVEL_INSTRUCAO_CARD_SOURCE}
    posterName={NIVEL_ETAPA_TEXTS[nivel].map.toLowerCase()}
    mapProps={useNivelMapProps(nivel, data, selection, onFiltersChange)}
    boxClassName={PROTO_MAP_FILL_CLASS}
    state={state}
    onRetry={onRetry}
  />
);
