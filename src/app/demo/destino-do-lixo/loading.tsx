import { LixoDashboard } from "@/components/LixoDashboard/LixoDashboard";
import {
  LIXO_LEAD,
  LIXO_MACROTHEME,
  LIXO_TITLE,
} from "@/components/LixoDashboard/lixoTexts";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { emptyLixoPanel } from "@/features/panels/lixo/lixoPanel";
import { LIXO_YEARS } from "@/features/panels/lixo/lixoRows";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como na analfabetismo: sem
// banco nem Contentful aqui, então valem os textos e os filtros padrão.
export default function LixoDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Destino do lixo…
      </p>
      <ProtoCover
        tone="infra"
        icon="wrench"
        title={LIXO_TITLE}
        lead={LIXO_LEAD}
        macroTheme={LIXO_MACROTHEME}
      />
      <LixoDashboard
        data={emptyLixoPanel(defaultTerritorialFilters(LIXO_YEARS))}
        loading
        catalogHref={getCatalogHref(LIXO_MACROTHEME)}
      />
    </HubTemplate>
  );
}
