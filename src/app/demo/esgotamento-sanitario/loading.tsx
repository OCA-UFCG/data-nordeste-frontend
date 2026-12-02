import { EsgotamentoDashboard } from "@/components/EsgotamentoDashboard/EsgotamentoDashboard";
import { EsgotamentoPageFrame } from "@/components/EsgotamentoDashboard/EsgotamentoPageFrame";
import { ESGOTAMENTO_LEAD } from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_MACROTHEME } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import {
  emptyEsgotamentoPanel,
  ESGOTAMENTO_YEAR_RANGE,
} from "@/features/panels/esgotamento/esgotamentoPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como na Saúde: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function EsgotamentoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Domicílios por tipo de esgotamento sanitário…
      </p>
      <EsgotamentoPageFrame
        macroTheme={ESGOTAMENTO_MACROTHEME}
        lead={ESGOTAMENTO_LEAD}
      >
        <EsgotamentoDashboard
          data={emptyEsgotamentoPanel(
            defaultTerritorialFilters(ESGOTAMENTO_YEAR_RANGE),
          )}
          loading
          catalogHref={getCatalogHref(ESGOTAMENTO_MACROTHEME)}
        />
      </EsgotamentoPageFrame>
    </HubTemplate>
  );
}
