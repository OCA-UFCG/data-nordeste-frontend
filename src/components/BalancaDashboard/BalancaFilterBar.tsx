"use client";

import { BALANCA_TITLE } from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_ICON } from "@/components/BalancaDashboard/balancaTheme";
import type { BalancaDashboardModel } from "@/components/BalancaDashboard/useBalancaDashboard";
import { ProtoMesField } from "@/components/ProtoPanel/ProtoMesField";
import { ProtoTerritorialFilters } from "@/components/ProtoPanel/ProtoTerritorialFilters";
import { isDefaultBalancaFilters } from "@/features/panels/balanca/balancaFilters";
import type { BalancaPanelData } from "@/features/panels/balanca/balancaPanel";
import {
  describeMesAno,
  periodosYearRange,
} from "@/features/panels/periodoMensal";
import { listYears } from "@/features/panels/territorialFilters";
import { describeSelectedTerritory } from "@/features/panels/territorialOptions";

/**
 * Barra de filtros da balança comercial: Ano, Mês, Área, Estado e Município,
 * como a da exportação sem a Seção.
 *
 * @example <BalancaFilterBar data={panel} dashboard={dashboard} top={0} stuck={false} barRef={ref} />
 */
export const BalancaFilterBar = ({
  data,
  dashboard,
  top,
  stuck,
  barRef,
}: {
  data: BalancaPanelData;
  dashboard: BalancaDashboardModel;
  top: number;
  stuck: boolean;
  barRef: React.Ref<HTMLDivElement>;
}) => {
  const { selection } = dashboard;
  const selectionData = { ...data, filters: selection };
  const resumo = `${describeSelectedTerritory(selectionData)} · ${describeMesAno(selection.mes, selection.ano)}`;

  return (
    <ProtoTerritorialFilters
      brand={{ icon: BALANCA_ICON, title: BALANCA_TITLE }}
      brandInBar
      data={selectionData}
      years={listYears(periodosYearRange(data.periodos))}
      onChange={dashboard.changeTerritorial}
      onClear={dashboard.reset}
      isDefault={isDefaultBalancaFilters(selection, data.periodos)}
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
