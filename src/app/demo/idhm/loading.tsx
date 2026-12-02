import { IdhmDashboard } from "@/components/IdhmDashboard/IdhmDashboard";
import { IdhmPageFrame } from "@/components/IdhmDashboard/IdhmPageFrame";
import { IDHM_LEAD } from "@/components/IdhmDashboard/idhmTexts";
import { IDHM_MACROTHEME } from "@/components/IdhmDashboard/idhmTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import {
  emptyIdhmPanel,
  IDHM_YEAR_RANGE,
} from "@/features/panels/idhm/idhmPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no PIB: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function IdhmDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel do IDHM…
      </p>
      <IdhmPageFrame macroTheme={IDHM_MACROTHEME} lead={IDHM_LEAD}>
        <IdhmDashboard
          data={emptyIdhmPanel(defaultTerritorialFilters(IDHM_YEAR_RANGE))}
          loading
          catalogHref={getCatalogHref(IDHM_MACROTHEME)}
        />
      </IdhmPageFrame>
    </HubTemplate>
  );
}
