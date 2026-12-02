import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RuaDashboard } from "@/components/RuaDashboard/RuaDashboard";
import { RuaPageFrame } from "@/components/RuaDashboard/RuaPageFrame";
import { RUA_LEAD } from "@/components/RuaDashboard/ruaTexts";
import { RUA_MACROTHEME } from "@/components/RuaDashboard/ruaTheme";
import { emptyRuaPanel, RUA_YEAR_RANGE } from "@/features/panels/rua/ruaPanel";
import { defaultTerritorialFilters } from "@/features/panels/territorialFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto, como no Saúde: sem banco nem
// Contentful aqui, então valem os textos e os filtros padrão.
export default function RuaDemoLoading() {
  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de População em situação de rua…
      </p>
      <RuaPageFrame macroTheme={RUA_MACROTHEME} lead={RUA_LEAD}>
        <RuaDashboard
          data={emptyRuaPanel(defaultTerritorialFilters(RUA_YEAR_RANGE))}
          loading
          catalogHref={getCatalogHref(RUA_MACROTHEME)}
        />
      </RuaPageFrame>
    </HubTemplate>
  );
}
