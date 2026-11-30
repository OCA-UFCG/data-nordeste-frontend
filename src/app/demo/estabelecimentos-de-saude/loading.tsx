import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { SaudeDashboard } from "@/components/SaudeDashboard/SaudeDashboard";
import { SaudePageFrame } from "@/components/SaudeDashboard/SaudePageFrame";
import { SAUDE_LEAD } from "@/components/SaudeDashboard/saudeTexts";
import { SAUDE_MACROTHEME } from "@/components/SaudeDashboard/saudeTheme";
import {
  emptySaudePanel,
  SAUDE_YEAR_RANGE,
} from "@/features/panels/saude/saudePanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no PIB: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function SaudeDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Estabelecimentos de saúde…
      </p>
      <SaudePageFrame macroTheme={SAUDE_MACROTHEME} lead={SAUDE_LEAD}>
        <SaudeDashboard
          data={emptySaudePanel(defaultTerritorialFilters(SAUDE_YEAR_RANGE))}
          loading
          catalogHref={getCatalogHref(SAUDE_MACROTHEME)}
        />
      </SaudePageFrame>
    </HubTemplate>
  );
}
