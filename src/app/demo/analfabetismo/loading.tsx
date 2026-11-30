import { AnalfabetismoDashboard } from "@/components/AnalfabetismoDashboard/AnalfabetismoDashboard";
import { AnalfabetismoPageFrame } from "@/components/AnalfabetismoDashboard/AnalfabetismoPageFrame";
import { ANALFABETISMO_LEAD } from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ANALFABETISMO_MACROTHEME } from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import {
  ANALFABETISMO_YEAR_RANGE,
  emptyAnalfabetismoPanel,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no PIB: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function AnalfabetismoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Analfabetismo…
      </p>
      <AnalfabetismoPageFrame
        macroTheme={ANALFABETISMO_MACROTHEME}
        lead={ANALFABETISMO_LEAD}
      >
        <AnalfabetismoDashboard
          data={emptyAnalfabetismoPanel(
            defaultTerritorialFilters(ANALFABETISMO_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(ANALFABETISMO_MACROTHEME)}
        />
      </AnalfabetismoPageFrame>
    </HubTemplate>
  );
}
