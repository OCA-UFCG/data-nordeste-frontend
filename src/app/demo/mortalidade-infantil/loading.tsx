import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { MortalidadeDashboard } from "@/components/MortalidadeDashboard/MortalidadeDashboard";
import { MortalidadePageFrame } from "@/components/MortalidadeDashboard/MortalidadePageFrame";
import { MORTALIDADE_LEAD } from "@/components/MortalidadeDashboard/mortalidadeTexts";
import { MORTALIDADE_MACROTHEME } from "@/components/MortalidadeDashboard/mortalidadeTheme";
import {
  emptyMortalidadePanel,
  MORTALIDADE_YEAR_RANGE,
} from "@/features/panels/mortalidade/mortalidadePanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no PIB: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function MortalidadeDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Mortalidade infantil…
      </p>
      <MortalidadePageFrame
        macroTheme={MORTALIDADE_MACROTHEME}
        lead={MORTALIDADE_LEAD}
      >
        <MortalidadeDashboard
          data={emptyMortalidadePanel(
            defaultTerritorialFilters(MORTALIDADE_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(MORTALIDADE_MACROTHEME)}
        />
      </MortalidadePageFrame>
    </HubTemplate>
  );
}
