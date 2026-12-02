"use client";

import { useMemo } from "react";
import type { MortalidadeCardProps } from "@/components/MortalidadeDashboard/mortalidadeCardProps";
import {
  MORTALIDADE_CARD_INFO,
  MORTALIDADE_CARD_SOURCE,
  MORTALIDADE_CARD_TITLES,
  MORTALIDADE_VALUE_LABELS,
} from "@/components/MortalidadeDashboard/mortalidadeTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import { MORTALIDADE_MAP_CLASSES } from "@/features/panels/mortalidade/mortalidadeClasses";
import { mortalidadeTaxaPorEstado } from "@/features/panels/mortalidade/mortalidadeEstados";
import { formatTaxaMortalidade } from "@/features/panels/mortalidade/mortalidadeFormat";
import type { MortalidadePanelData } from "@/features/panels/mortalidade/mortalidadePanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = MORTALIDADE_CARD_TITLES.map;

// Município sem nascido vivo não tem taxa e fica "sem dado" no mapa.
const taxaPorMunicipio = (mapa: MortalidadePanelData["mapa"]) =>
  new Map(
    mapa.flatMap((item) =>
      item.taxa === null ? [] : [[item.cdMun, item.taxa] as const],
    ),
  );

// Os números saem de todos os municípios da área (`data.mapa`): só mudam com
// Área e Ano, não com o zoom. IMPORTANT: taxa não se soma; o hover do estado
// usa `stateValues` (a taxa das somas), não a soma das taxas municipais.
const useMortalidadeMapProps = (
  data: MortalidadePanelData,
  selection: TerritorialFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => {
  const values = useMemo(() => taxaPorMunicipio(data.mapa), [data.mapa]);
  const stateValues = useMemo(
    () => mortalidadeTaxaPorEstado(data.mapa),
    [data.mapa],
  );

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue: formatTaxaMortalidade,
    valueLabel: MORTALIDADE_VALUE_LABELS.taxa,
    label: `Mapa da ${TITLE.toLowerCase()}`,
    values,
    stateValues,
    classes: MORTALIDADE_MAP_CLASSES,
  };
};

// Faixas da legenda do mapa, as mesmas de MORTALIDADE_MAP_CLASSES.
const MAP_INFO = (
  <>
    <p>{MORTALIDADE_CARD_INFO.map}</p>
    <p className="mt-2">Classificação (óbitos por 1.000 nascidos vivos):</p>
    <ul className="mt-1 list-disc pl-5">
      <li>
        <b>Baixo:</b> menos de 20;
      </li>
      <li>
        <b>Médio:</b> 20 a 49;
      </li>
      <li>
        <b>Alto:</b> 50 ou mais.
      </li>
    </ul>
  </>
);

/**
 * Card "Taxa de mortalidade infantil por município": cada município na cor da
 * faixa da sua taxa. Aproximar ou clicar no mapa troca Estado e Município no
 * filtro do painel, pelo mesmo caminho da barra. No desktop, o mapa estica até
 * a altura dos dois cards empilhados ao lado, como no Lixo.
 *
 * @example <MortalidadeMapCard data={panel} selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const MortalidadeMapCard = ({
  data,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Pick<MortalidadeCardProps, "data" | "state" | "onRetry"> & {
  selection: TerritorialFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = useMortalidadeMapProps(data, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${selection.ano}`}
      info={MAP_INFO}
      source={MORTALIDADE_CARD_SOURCE}
      posterName="taxa de mortalidade infantil"
      mapProps={mapProps}
      boxClassName={PROTO_MAP_FILL_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
