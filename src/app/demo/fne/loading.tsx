import { FneDashboard } from "@/components/FneDashboard/FneDashboard";
import {
  FNE_ICON_NAME,
  FNE_LEAD,
  FNE_MACROTHEME,
  FNE_TITLE,
} from "@/components/FneDashboard/fnePanelTexts";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { DEFAULT_FNE_FILTERS } from "@/features/panels/fne/fneFilters";
import { emptyFnePanel } from "@/features/panels/fne/fnePanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto: sem banco nem Contentful aqui,
// então valem os textos do Figma.
export default function FneDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel do FNE…
      </p>
      <ProtoCover
        tone="fne"
        icon={FNE_ICON_NAME}
        title={FNE_TITLE}
        lead={FNE_LEAD}
        macroTheme={FNE_MACROTHEME}
      />
      <FneDashboard
        data={emptyFnePanel(DEFAULT_FNE_FILTERS)}
        loading
        catalogHref={getCatalogHref(FNE_MACROTHEME)}
      />
    </HubTemplate>
  );
}
