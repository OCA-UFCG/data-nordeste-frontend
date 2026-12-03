"use client";

import { useId } from "react";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import { INOVA_CULTURA_BRAND } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  INOVA_CULTURA_ICON,
  INOVA_CULTURA_TONE,
} from "@/components/InovaCulturaDashboard/inovaCulturaTheme";
import type { InovaCulturaDashboardModel } from "@/components/InovaCulturaDashboard/useInovaCulturaDashboard";
import { ProtoFilterBar } from "@/components/ProtoPanel/ProtoFilterBar";
import { protoFieldLook } from "@/components/ProtoPanel/ProtoSelectField";
import { ProtoViewBar } from "@/components/ProtoPanel/ProtoViewBar";
import { useProtoSticky } from "@/components/ProtoPanel/useProtoSticky";
import {
  INOVA_VISOES,
  isDefaultInovaFilters,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";

// Seleção única com a opção vazia ("Todos"/"Todas") que devolve null.
const EstadoField = ({
  dashboard,
  look,
}: {
  dashboard: InovaCulturaDashboardModel;
  look: ComboboxLook;
}) => {
  const id = useId();
  const { filters } = dashboard;

  return (
    <MultiSelectCombobox
      id={`${id}-uf`}
      label="Estado"
      plural="estados"
      emptyLabel="Todos"
      single
      values={filters.uf ? [filters.uf] : []}
      options={dashboard.ufOptions.map((opcao) => ({
        value: opcao.uf,
        label: opcao.nome,
      }))}
      onChange={([uf]) =>
        dashboard.changeFilters({ ...filters, uf: uf || null })
      }
      {...look}
    />
  );
};

const CategoriaField = ({
  dashboard,
  look,
}: {
  dashboard: InovaCulturaDashboardModel;
  look: ComboboxLook;
}) => {
  const id = useId();
  const { filters } = dashboard;

  return (
    <MultiSelectCombobox
      id={`${id}-categoria`}
      label="Categoria"
      plural="categorias"
      emptyLabel="Todas"
      single
      values={filters.categoria ? [filters.categoria] : []}
      options={dashboard.categoriaOptions.map((categoria) => ({
        value: categoria,
        label: categoria,
      }))}
      onChange={([categoria]) =>
        dashboard.changeFilters({ ...filters, categoria: categoria || null })
      }
      {...look}
    />
  );
};

/**
 * Abas do edital (estados e categoria) e a barra de filtros da aba aberta: o
 * campo Estado na aba de estados, o campo Categoria na de categoria.
 *
 * @example <InovaCulturaFilterBar dashboard={dashboard} disabled={false} />
 */
export const InovaCulturaFilterBar = ({
  dashboard,
  disabled,
}: {
  dashboard: InovaCulturaDashboardModel;
  disabled?: boolean;
}) => {
  const sticky = useProtoSticky();
  const { filters } = dashboard;

  // Um campo só, que ocupa a linha inteira no desktop (Figma; `fillRow` do PIB).
  const renderFields = (wide: boolean) => {
    const look = protoFieldLook(wide, !wide, true);

    return filters.visao === "estados" ? (
      <EstadoField dashboard={dashboard} look={look} />
    ) : (
      <CategoriaField dashboard={dashboard} look={look} />
    );
  };

  return (
    <>
      <ProtoViewBar
        tone={INOVA_CULTURA_TONE}
        visoes={INOVA_VISOES}
        idPrefix="inova-visao"
        panelId="inova-painel"
        active={filters.visao}
        onSelect={dashboard.selectVisao}
      />
      <ProtoFilterBar
        summaryTitle={dashboard.legenda}
        brand={{ icon: INOVA_CULTURA_ICON, title: INOVA_CULTURA_BRAND }}
        fillRow
        disabled={disabled}
        renderFields={renderFields}
        isDefault={isDefaultInovaFilters(filters)}
        onClear={dashboard.clear}
        top={sticky.filterTop}
        stuck={sticky.stuck}
        barRef={sticky.filterRef}
      />
    </>
  );
};
