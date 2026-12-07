"use client";

import { useId } from "react";
import { EXPORTACAO_TITLE } from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import type { ComexFilterModel } from "@/components/ExportacaoDashboard/useExportacaoDashboard";
import {
  type ComboboxLook,
  MultiSelectCombobox,
} from "@/components/Panel/filters/MultiSelectCombobox";
import { ProtoMesField } from "@/components/ProtoPanel/ProtoMesField";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { isDefaultExportacaoFilters } from "@/features/panels/exportacao/exportacaoFilters";
import type { ExportacaoPanelData } from "@/features/panels/exportacao/exportacaoPanel";
import type { PeriodosMensais } from "@/features/panels/periodoMensal";
import {
  describeMesAno,
  periodosYearRange,
} from "@/features/panels/periodoMensal";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

// O que a barra lê do painel: a exportação e a importação têm os mesmos
// filtros.
type ComexFilterData = Pick<
  ExportacaoPanelData,
  "secoes" | "ufs" | "municipios"
> & { periodos: PeriodosMensais };

// INTENTIONAL: a Seção só existe nas abas Produto e Mercado, como no Power BI;
// a aba Geral a ignora (e por isso não a mostra), mas ela continua na URL.
const SecaoField = ({
  data,
  dashboard,
  look,
}: {
  data: ComexFilterData;
  dashboard: ComexFilterModel;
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
 * Barra de filtros da exportação (e da importação, com `title`): a barra
 * territorial (Ano, Área, Estado e Município) com o Mês depois do Ano e, fora
 * da aba Geral, a Seção na frente, na ordem do Figma.
 *
 * @example <ExportacaoFilterBar data={panel} dashboard={dashboard} top={top} stuck={false} barRef={ref} />
 */
export const ExportacaoFilterBar = ({
  data,
  dashboard,
  title = EXPORTACAO_TITLE,
  top,
  stuck,
  barRef,
}: {
  data: ComexFilterData;
  dashboard: ComexFilterModel;
  title?: string;
  top: number;
  stuck: boolean;
  barRef: React.Ref<HTMLDivElement>;
}) => {
  const { selection, tab } = dashboard;
  const selectionData = { ...data, filters: selection };
  const resumo = `${describeSelectedTerritory(selectionData)} · ${describeMesAno(selection.mes, selection.ano)}`;

  return (
    <ProtoTerritorialFilters
      brand={{ icon: EXPORTACAO_ICON, title }}
      brandInBar
      data={selectionData}
      years={listYears(periodosYearRange(data.periodos))}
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
          <ProtoMesField
            periodos={data.periodos}
            ano={selection.ano}
            mes={selection.mes}
            onChange={(mes) => dashboard.changeFilters({ ...selection, mes })}
            look={look}
          />
        ),
      }}
      top={top}
      stuck={stuck}
      barRef={barRef}
    />
  );
};
