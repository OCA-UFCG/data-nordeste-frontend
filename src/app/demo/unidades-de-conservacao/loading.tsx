import { ConservacaoDashboard } from "@/components/ConservacaoDashboard/ConservacaoDashboard";
import { ConservacaoPageFrame } from "@/components/ConservacaoDashboard/ConservacaoPageFrame";
import { CONSERVACAO_LEAD } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_MACROTHEME } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ConservacaoVisaoPanel,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { CONSERVACAO_DEFAULT_FILTERS } from "@/features/panels/conservacao/conservacaoFilters";
import { emptyConservacaoPanel } from "@/features/panels/conservacao/conservacaoPanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página com os cards da Visão geral em esqueleto, como nos outros
// painéis demo: sem banco nem Contentful aqui, então valem os textos e os
// filtros padrão.
export default function ConservacaoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Unidades de Conservação…
      </p>
      <ConservacaoPageFrame
        macroTheme={CONSERVACAO_MACROTHEME}
        lead={CONSERVACAO_LEAD}
      >
        <ConservacaoVisaoTabs active="geral" />
        <ConservacaoVisaoPanel>
          <ConservacaoDashboard
            data={emptyConservacaoPanel(CONSERVACAO_DEFAULT_FILTERS)}
            loading
            catalogHref={getCatalogHref(CONSERVACAO_MACROTHEME)}
          />
        </ConservacaoVisaoPanel>
      </ConservacaoPageFrame>
    </HubTemplate>
  );
}
