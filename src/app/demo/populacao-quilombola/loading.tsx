import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { QuilombolaDashboard } from "@/components/QuilombolaDashboard/QuilombolaDashboard";
import { QuilombolaPageFrame } from "@/components/QuilombolaDashboard/QuilombolaPageFrame";
import { QUILOMBOLA_LEAD } from "@/components/QuilombolaDashboard/quilombolaTexts";
import { QUILOMBOLA_MACROTHEME } from "@/components/QuilombolaDashboard/quilombolaTheme";
import {
  emptyQuilombolaPanel,
  QUILOMBOLA_YEAR_RANGE,
} from "@/features/panels/quilombola/quilombolaPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no PIB: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function QuilombolaDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de População quilombola…
      </p>
      <QuilombolaPageFrame
        macroTheme={QUILOMBOLA_MACROTHEME}
        lead={QUILOMBOLA_LEAD}
      >
        <QuilombolaDashboard
          data={emptyQuilombolaPanel(
            defaultTerritorialFilters(QUILOMBOLA_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(QUILOMBOLA_MACROTHEME)}
        />
      </QuilombolaPageFrame>
    </HubTemplate>
  );
}
