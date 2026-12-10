"use client";

import { useMemo } from "react";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  type RecorteAdapter,
  useRecorteFilters,
} from "@/components/PanelMap/usePanelMapFilters";
import type { ProtoCardState } from "@/components/ProtoPanel/ProtoCard";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { FneFilters, FneVisao } from "@/features/panels/fne/fneFilters";
import { FNE_FORMATTERS } from "@/features/panels/fne/fneLabels";
import { FNE_MAP_CLASSES } from "@/features/panels/fne/fneMapClasses";
import {
  fneMapArea,
  fneToRecorte,
  recorteToFne,
} from "@/features/panels/fne/fneMapRecorte";
import type { FneMapRegion } from "@/features/panels/fne/fnePanel";
import { areaLabel } from "@/features/panels/territorialOptions";

// Títulos do Figma, um por aba.
const TITLES: Record<FneVisao, string> = {
  quantidade: "Contratações por município",
  valor: "Valor das contratações por município",
};

const VALUE_LABELS: Record<FneVisao, string> = {
  quantidade: "Contratações",
  valor: "Valor contratado",
};

// Doc "Texto base (i) painéis 2.0" do time de dados (seções 30 e 31, FNE).
const INFO: Record<FneVisao, string> = {
  quantidade:
    "Número de operações de crédito do Fundo Constitucional de Financiamento do Nordeste (FNE) em cada município no ano selecionado. O fundo financia atividades produtivas na área de atuação da Sudene para apoiar o desenvolvimento econômico e social da região. A distribuição das contratações permite acompanhar o alcance do crédito nos municípios do interior.",
  valor:
    "Soma, em reais, dos valores das operações de crédito do Fundo Constitucional de Financiamento do Nordeste (FNE) contratadas em cada município no ano selecionado. Permite observar como os recursos se distribuem pelo território.",
};

const SOURCE = "Fonte: Banco do Nordeste (BNB) · Data Nordeste";

const FNE_ADAPTER: RecorteAdapter<FneFilters> = {
  toRecorte: fneToRecorte,
  fromRecorte: recorteToFne,
};

// PERF: Map memorizado — o PanelMap refaz a malha quando os `values` mudam de
// identidade. Quantidade e valor se somam, então o hover por estado soma os
// municípios (sem `stateValues`), como no CAGED.
const useFneMapProps = (
  mapa: readonly FneMapRegion[],
  visao: FneVisao,
  selection: FneFilters,
  onFiltersChange: (filters: FneFilters) => void,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(mapa.map((region) => [region.code, region[visao]])),
    [mapa, visao],
  );

  return {
    ...useRecorteFilters(selection, FNE_ADAPTER, onFiltersChange),
    ano: selection.ano,
    area: fneMapArea(selection),
    indicator: "valores",
    deepest: "municipio",
    formatValue: FNE_FORMATTERS[visao],
    valueLabel: VALUE_LABELS[visao],
    label: `Mapa de ${TITLES[visao].toLowerCase()}`,
    values,
    classes: FNE_MAP_CLASSES[visao],

    // Figma "Novos painéis": mapa chapado, sem ladrilhos.
    variant: "flat",
  };
};

/**
 * Card do mapa do FNE: cada município na cor da faixa da aba (quantidade ou
 * valor). Semiárido e Caatinga isolam a área no mapa; clicar ou aproximar
 * escolhe o Estado e depois o Município, pelo mesmo caminho dos filtros.
 *
 * @example <FneMapaCard mapa={data.mapa} visao="valor" selection={data.filters} onFiltersChange={change} state="ok" onRetry={retry} />
 */
export const FneMapaCard = ({
  mapa,
  visao,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: {
  mapa: readonly FneMapRegion[];
  visao: FneVisao;
  selection: FneFilters;
  onFiltersChange: (filters: FneFilters) => void;
  state: ProtoCardState;
  onRetry: () => void;
}) => {
  const mapProps = useFneMapProps(mapa, visao, selection, onFiltersChange);

  return (
    <ProtoValuesMapCard
      title={TITLES[visao]}
      subtitle={`Municípios · ${areaLabel(mapProps.area)} · ${selection.ano}`}
      info={INFO[visao]}
      source={SOURCE}
      posterName={TITLES[visao].toLowerCase()}
      mapProps={mapProps}
      state={state}
      onRetry={onRetry}
    />
  );
};
