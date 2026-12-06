import { CagedDashboard } from "@/components/CagedDashboard/CagedDashboard";
import {
  CAGED_LEAD,
  CAGED_MACROTHEME,
  CAGED_TITLE,
} from "@/components/CagedDashboard/cagedTexts";
import { CAGED_ICON } from "@/components/CagedDashboard/cagedTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import {
  CAGED_FALLBACK_PERIODOS,
  defaultCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import { emptyCagedPanel } from "@/features/panels/caged/cagedPanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto (`loading` →
// `allCagedCards("loading")`): sem banco nem Contentful aqui, então valem os
// textos do protótipo e os meses conhecidos da última carga.
export default function CagedDemoLoading() {
  const periodos = CAGED_FALLBACK_PERIODOS;

  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel do CAGED…
      </p>
      <ProtoCover
        tone="pib"
        icon={CAGED_ICON}
        title={CAGED_TITLE}
        lead={CAGED_LEAD}
        macroTheme={CAGED_MACROTHEME}
      />
      <CagedDashboard
        data={emptyCagedPanel(defaultCagedFilters(periodos), periodos)}
        loading
        catalogHref={getCatalogHref(CAGED_MACROTHEME)}
      />
    </HubTemplate>
  );
}
