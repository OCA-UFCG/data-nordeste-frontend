"use client";

import { useComexMapProps } from "@/components/ExportacaoDashboard/ExportacaoMapaCard";
import type { ImportacaoCardProps } from "@/components/ImportacaoDashboard/importacaoCardProps";
import { IMPORTACAO_INFO } from "@/components/ImportacaoDashboard/importacaoInfo";
import {
  IMPORTACAO_CARD_TITLES,
  IMPORTACAO_SOURCE,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import { ProtoValuesMapCard } from "@/components/ProtoPanel/ProtoValuesMapCard";
import type { ExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import { IMPORTACAO_MAP_CLASSES } from "@/features/panels/importacao/importacaoMapClasses";
import type { TerritorialFilters } from "@/features/panels/territorialFilters";
import { areaLabel } from "@/features/panels/territorialOptions";

const TITLE = IMPORTACAO_CARD_TITLES.mapa;

const MAP_LABEL = "Mapa do valor FOB importado por município";

/**
 * Card do mapa municipal (aba Geral): cada município na cor da faixa do valor
 * FOB que importou no mês, pelo domicílio fiscal da empresa. Aproximar ou
 * clicar no mapa troca Estado e Município no filtro do painel.
 *
 * @example <ImportacaoMapaCard data={panel} periodo="agosto de 2026" selection={filters} onFiltersChange={request} state="ok" onRetry={retry} />
 */
export const ImportacaoMapaCard = ({
  data,
  periodo,
  selection,
  onFiltersChange,
  state,
  onRetry,
}: Omit<ImportacaoCardProps, "place"> & {
  selection: ExportacaoFilters;
  onFiltersChange: (filters: TerritorialFilters) => void;
}) => {
  const mapProps = {
    ...useComexMapProps(
      data.geral.municipios,
      selection,
      onFiltersChange,
      MAP_LABEL,
    ),
    classes: IMPORTACAO_MAP_CLASSES,
    emptyClassesInColor: true,
  };

  return (
    <ProtoValuesMapCard
      title={TITLE}
      subtitle={`Municípios · ${areaLabel(selection.area)} · ${periodo}`}
      info={IMPORTACAO_INFO.mapa}
      source={IMPORTACAO_SOURCE}
      posterName={TITLE.toLowerCase()}
      mapProps={mapProps}
      state={state}
      onRetry={onRetry}
    />
  );
};
