"use client";

import { useMemo } from "react";
import {
  type ExportacaoCardProps,
  withSecaoSubtitle,
} from "@/components/ExportacaoDashboard/exportacaoCardProps";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
  EXPORTACAO_SOURCE,
  EXPORTACAO_VALUE_LABELS,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { usePanelMapFilters } from "@/components/PanelMap/usePanelMapFilters";
import { protoInfoContent } from "@/components/ProtoPanel/ProtoRichParagraphs";
import {
  PROTO_MAP_FILL_CLASS,
  ProtoValuesMapCard,
} from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import { formatDolares } from "@/features/panels/exportacao/exportacaoFormat";
import {
  COMEX_MAP_CLASSES,
  EXPORTACAO_MAP_CLASSES,
} from "@/features/panels/exportacao/exportacaoMapClasses";
import type { ExportacaoMunicipio } from "@/features/panels/exportacao/exportacaoPanel";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = EXPORTACAO_CARD_TITLES.mapa;

const MAP_LABEL = "Mapa do valor FOB exportado por município";

const formatValue = (value: number) => formatDolares(value);

// Dinheiro soma: o hover por estado é a soma dos municípios dele.
const somaPorUf = (municipios: readonly ExportacaoMunicipio[]) =>
  municipios.reduce(
    (somas, { uf, fob }) => somas.set(uf, (somas.get(uf) ?? 0) + fob),
    new Map<string, number>(),
  );

/**
 * Props do mapa municipal de valor FOB (exportação ou importação), com as
 * faixas do Power BI. PERF: Maps memorizados — o PanelMap refaz a malha
 * quando os `values` mudam de identidade, e os municípios só mudam numa nova
 * carga.
 *
 * @example const mapProps = useComexMapProps(panel.geral.municipios, selection, request, "Mapa do valor FOB importado por município");
 */
export const useComexMapProps = (
  municipios: readonly ExportacaoMunicipio[],
  selection: ExportacaoFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
  label: string,
): PanelMapProps => {
  const values = useMemo(
    () => new Map(municipios.map((item) => [item.code, item.fob])),
    [municipios],
  );
  const stateValues = useMemo(() => somaPorUf(municipios), [municipios]);

  return {
    ...usePanelMapFilters(selection, onFiltersChange),
    indicator: "valores",
    deepest: "municipio",
    formatValue,
    valueLabel: EXPORTACAO_VALUE_LABELS.fob,
    label,
    values,
    stateValues,
    classes: COMEX_MAP_CLASSES,
  };
};

/**
 * Props do mapa municipal da exportação. Feedback do painel (12/2026): a
 * consulta só traz os municípios que exportaram no mês (`HAVING SUM(fob) > 0`
 * em `loadMunicipios`); os demais exportaram $0, não são "Sem dado". As
 * faixas são as da Exportação ("≤ $ 10 mil" … "> $ 1 Bi").
 *
 * @example const mapProps = useExportacaoMapProps(panel.mercado.municipios, selection, request);
 */
const useExportacaoMapProps = (
  municipios: readonly ExportacaoMunicipio[],
  selection: ExportacaoFilters,
  onFiltersChange: (filters: TerritorialFilters) => void,
): PanelMapProps => ({
  ...useComexMapProps(municipios, selection, onFiltersChange, MAP_LABEL),
  classes: EXPORTACAO_MAP_CLASSES,
  missingValue: 0,
  emptyClassesInColor: true,
});

/**
 * Card do mapa municipal (aba Mercado): cada município na cor da faixa do
 * valor FOB que exportou no mês. Aproximar ou clicar no mapa troca Estado e
 * Município no filtro do painel, pelo mesmo caminho da barra.
 *
 * @example <ExportacaoMapaCard data={panel} periodo="agosto de 2026" selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const ExportacaoMapaCard = ({
  data,
  periodo,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Omit<ExportacaoCardProps, "place"> & {
  selection: ExportacaoFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = useExportacaoMapProps(
    data.mercado.municipios,
    selection,
    onFiltersChange,
  );

  // O mapa estica até a altura da coluna ao lado (Fatia de mercado e Top 10
  // destinos), como no Figma; com os 480 px fixos, sobrava um vão em branco
  // embaixo da legenda (QA de 15/12/2026). No celular, 400 px.
  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={withSecaoSubtitle(
        `Municípios · ${areaLabel(selection.area)} · ${periodo}`,
        data,
      )}
      info={protoInfoContent(EXPORTACAO_INFO.mapa)}
      source={EXPORTACAO_SOURCE}
      posterName={TITLE.toLowerCase()}
      mapProps={mapProps}
      boxClassName={PROTO_MAP_FILL_CLASS}
      state={state}
      onRetry={onRetry}
    />
  );
};
