import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { CisternasDashboard } from "@/components/CisternasDashboard/CisternasDashboard";
import { CisternasPageFrame } from "@/components/CisternasDashboard/CisternasPageFrame";
import { CISTERNAS_LEAD } from "@/components/CisternasDashboard/cisternasTexts";
import { CISTERNAS_MACROTHEME } from "@/components/CisternasDashboard/cisternasTheme";
import {
  CISTERNAS_YEAR_RANGE,
  emptyCisternasPanel,
} from "@/features/panels/cisternas/cisternasPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como na Saúde: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function CisternasDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Cisternas…
      </p>
      <CisternasPageFrame
        macroTheme={CISTERNAS_MACROTHEME}
        lead={CISTERNAS_LEAD}
      >
        <CisternasDashboard
          data={emptyCisternasPanel(
            defaultTerritorialFilters(CISTERNAS_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(CISTERNAS_MACROTHEME)}
        />
      </CisternasPageFrame>
    </HubTemplate>
  );
}
