"use client";

import { useId } from "react";
import { EXPORTACAO_TITLE } from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import type { ExportacaoDashboardModel } from "@/components/ExportacaoDashboard/useExportacaoDashboard";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import {
  describeMesAno,
  exportacaoYears,
  isDefaultExportacaoFilters,
  mesesDoAno,
  mesLabel,
} from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

const MesField = ({
  data,
  dashboard,
  look,
}: {
  data: ExportacaoPanelData;
  dashboard: ExportacaoDashboardModel;
  look: ComboboxLook;
}) => {
  const id = useId();
  const { selection } = dashboard;

  return (
    <MultiSelectCombobox
      id={`${id}-mes`}
      label="Mês"
      plural="meses"
      single
      required
      values={[String(selection.mes)]}
      options={mesesDoAno(data.periodos, selection.ano).map((mes) => ({
        value: String(mes),
        label: mesLabel(mes),
      }))}
      onChange={([mes]) =>
        dashboard.changeFilters({ ...selection, mes: Number(mes) })
      }
      {...look}
    />
  );
};

// INTENTIONAL: a Seção só existe nas abas Produto e Mercado, como no Power BI;
// a aba Geral a ignora (e por isso não a mostra), mas ela continua na URL.
const SecaoField = ({
  data,
  dashboard,
  look,
}: {
  data: ExportacaoPanelData;
  dashboard: ExportacaoDashboardModel;
  look: ComboboxLook;
}) => {
  const id = useId();
  const { selection } = dashboard;

  return (
    <MultiSelectCombobox
      id={`${id}-secao`}
      label="Seção"
      plural="seções"
      emptyLabel="Todas"
      single
      values={selection.secao ? [selection.secao] : []}
      options={data.secoes.map((secao) => ({
        value: secao.codigo,
        label: secao.nome,
      }))}
      onChange={([secao]) =>
        dashboard.changeFilters({ ...selection, secao: secao || undefined })
      }
      {...look}
    />
  );
};

/**
 * Barra de filtros da exportação: a barra territorial (Ano, Área, Estado e
 * Município) com o Mês depois do Ano e, nas abas Produto e Mercado, a Seção
 * na frente, na ordem do Figma.
 *
 * @example <ExportacaoFilterBar data={panel} dashboard={dashboard} sticky={sticky} />
 */
export const ExportacaoFilterBar = ({
  data,
  dashboard,
  top,
  stuck,
  barRef,
}: {
  data: ExportacaoPanelData;
  dashboard: ExportacaoDashboardModel;
  top: number;
  stuck: boolean;
  barRef: React.Ref<HTMLDivElement>;
}) => {
  const { selection, tab } = dashboard;
  const selectionData = { ...data, filters: selection };
  const resumo = `${describeSelectedTerritory(selectionData)} · ${describeMesAno(selection.mes, selection.ano)}`;

  return (
    <ProtoTerritorialFilters
      brand={{ icon: EXPORTACAO_ICON, title: EXPORTACAO_TITLE }}
      brandInBar
      data={selectionData}
      years={exportacaoYears(data.periodos)}
      onChange={dashboard.changeTerritorial}
      onClear={dashboard.reset}
      isDefault={isDefaultExportacaoFilters(selection, data.periodos)}
      summaryTitle={resumo}
      extraFields={{
        leading:
          tab === "geral"
            ? undefined
            : (look) => (
                <SecaoField data={data} dashboard={dashboard} look={look} />
              ),
        afterYear: (look) => (
          <MesField data={data} dashboard={dashboard} look={look} />
        ),
      }}
      top={top}
      stuck={stuck}
      barRef={barRef}
    />
  );
};
