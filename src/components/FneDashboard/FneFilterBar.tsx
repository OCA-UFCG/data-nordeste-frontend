"use client";

import { type Ref, useId } from "react";
import {
  FNE_ICON_NAME,
  FNE_SHORT_TITLE,
} from "@/components/FneDashboard/fnePanelTexts";
import type { FneDashboardModel } from "@/components/FneDashboard/useFneDashboard";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import {
  FNE_BIOMAS,
  FNE_YEAR_RANGE,
  type FneBioma,
  type FneSemiarido,
  isDefaultFneFilters,
} from "@/features/panels/fne/fneFilters";
import type { FnePanelData } from "@/features/panels/fne/fnePanel";
import { describeFneSelection } from "@/features/panels/fne/fneSelection";
import {
  fneToTerritorial,
  territorialToFne,
} from "@/features/panels/fne/fneTerritorial";
import { listYears } from "@/features/panels/territorialFilters";

// Opções como no painel do ArcGIS: o campo já se chama "Semiárido".
const SEMIARIDO_OPTIONS = [
  { value: "sim", label: "Sim" },
  { value: "nao", label: "Não" },
];

const BIOMA_OPTIONS = FNE_BIOMAS.map((bioma) => ({
  value: bioma,
  label: bioma,
}));

// Semiárido e Bioma: escolha única, "Todos" sem escolha. São a "macroárea"
// do FNE: escolher um isola esses municípios no mapa (`fneMapArea`).
const RecorteFields = ({
  dashboard,
  look,
}: {
  dashboard: FneDashboardModel;
  look: ComboboxLook;
}) => {
  const id = useId();
  const { selection, changeFilters } = dashboard;

  return (
    <>
      <MultiSelectCombobox
        id={`${id}-semiarido`}
        label="Semiárido"
        plural="opções"
        emptyLabel="Todos"
        single
        values={selection.semiarido ? [selection.semiarido] : []}
        options={SEMIARIDO_OPTIONS}
        onChange={([semiarido]) =>
          changeFilters({
            ...selection,
            semiarido: (semiarido as FneSemiarido) || undefined,
          })
        }
        {...look}
      />
      <MultiSelectCombobox
        id={`${id}-bioma`}
        label="Bioma"
        plural="biomas"
        emptyLabel="Todos"
        single
        values={selection.bioma ? [selection.bioma] : []}
        options={BIOMA_OPTIONS}
        onChange={([bioma]) =>
          changeFilters({
            ...selection,
            bioma: (bioma as FneBioma) || undefined,
          })
        }
        {...look}
      />
    </>
  );
};

/**
 * Barra de filtros do FNE, na ordem do Figma: Ano, Semiárido, Bioma, Estado e
 * Município, todos de escolha única, com a marca "FNE" na barra. Estado e
 * Município só listam o que existe no recorte (`resolveFneSelection`).
 *
 * @example <FneFilterBar data={panel} dashboard={dashboard} top={top} stuck={false} barRef={ref} />
 */
export const FneFilterBar = ({
  data,
  dashboard,
  top,
  stuck,
  barRef,
}: {
  data: FnePanelData;
  dashboard: FneDashboardModel;
  top: number;
  stuck: boolean;
  barRef: Ref<HTMLDivElement>;
}) => {
  const { selection } = dashboard;
  const places = { ufs: data.ufs, municipios: data.municipios };

  return (
    <ProtoTerritorialFilters
      brand={{ icon: FNE_ICON_NAME, title: FNE_SHORT_TITLE }}
      brandInBar
      showArea={false}
      data={{ ...places, filters: fneToTerritorial(selection) }}
      years={listYears(FNE_YEAR_RANGE)}
      onChange={(next) =>
        dashboard.changeFilters(territorialToFne(selection, next))
      }
      onClear={dashboard.reset}
      isDefault={isDefaultFneFilters(selection)}
      summaryTitle={describeFneSelection({ ...places, filters: selection })}
      extraFields={{
        afterYear: (_yearLook, placeLook) => (
          <RecorteFields dashboard={dashboard} look={placeLook} />
        ),
      }}
      top={top}
      stuck={stuck}
      barRef={barRef}
    />
  );
};
