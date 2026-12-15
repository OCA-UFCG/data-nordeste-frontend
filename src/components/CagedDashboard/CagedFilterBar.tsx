"use client";

import { CAGED_SHORT_TITLE } from "@/components/CagedDashboard/cagedTexts";
import { CAGED_ICON } from "@/components/CagedDashboard/cagedTheme";
import type { CagedDashboardModel } from "@/components/CagedDashboard/useCagedDashboard";
import { ProtoMesField } from "@/components/ProtoPanel/ProtoMesField";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { isDefaultCagedFilters } from "@/features/panels/caged/cagedFilters";
import type { CagedPanelData } from "@/features/panels/caged/cagedPanel";
import {
  describeMesAno,
  periodosYearRange,
} from "@/features/panels/periodoMensal";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

/**
 * Barra de filtros do CAGED: a barra territorial (Ano, Área, Estado e
 * Município) com o Mês depois do Ano, como na Exportação.
 *
 * @example <CagedFilterBar data={panel} dashboard={dashboard} top={sticky.filterTop} stuck={sticky.stuck} barRef={sticky.filterRef} />
 */
export const CagedFilterBar = ({
  data,
  dashboard,
  top,
  stuck,
  barRef,
}: {
  data: CagedPanelData;
  dashboard: CagedDashboardModel;
  top: number;
  stuck: boolean;
  barRef: React.Ref<HTMLDivElement>;
}) => {
  const { selection } = dashboard;
  const selectionData = { ...data, filters: selection };
  const resumo = `${describeSelectedTerritory(selectionData)} · ${describeMesAno(selection.mes, selection.ano)}`;

  return (
    <ProtoTerritorialFilters
      brand={{ icon: CAGED_ICON, title: CAGED_SHORT_TITLE }}
      brandInBar
      data={selectionData}
      years={listYears(periodosYearRange(data.periodos))}
      onChange={dashboard.changeTerritorial}
      onClear={dashboard.reset}
      isDefault={isDefaultCagedFilters(selection, data.periodos)}
      summaryTitle={resumo}
      extraFields={{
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
