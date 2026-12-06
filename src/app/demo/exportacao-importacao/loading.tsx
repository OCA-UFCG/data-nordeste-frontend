import { BalancaDashboard } from "@/components/BalancaDashboard/BalancaDashboard";
import {
  BALANCA_LEAD,
  BALANCA_MACROTHEME,
  BALANCA_TITLE,
} from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_ICON } from "@/components/BalancaDashboard/balancaTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { defaultBalancaFilters } from "@/features/panels/balanca/balancaFilters";
import { emptyBalancaPanel } from "@/features/panels/balanca/balancaPanel";
import { EXPORTACAO_FALLBACK_PERIODOS } from "@/features/panels/exportacao/exportacaoFilters";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto: sem banco nem Contentful aqui,
// então valem os textos do protótipo e os anos conhecidos da última carga.
export default function BalancaDemoLoading() {
  const periodos = EXPORTACAO_FALLBACK_PERIODOS;

  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel Exportação vs. Importação…
      </p>
      <ProtoCover
        tone="pib"
        icon={BALANCA_ICON}
        title={BALANCA_TITLE}
        lead={BALANCA_LEAD}
        macroTheme={BALANCA_MACROTHEME}
      />
      <BalancaDashboard
        data={emptyBalancaPanel(defaultBalancaFilters(periodos), periodos)}
        loading
        catalogHref={getCatalogHref(BALANCA_MACROTHEME)}
      />
    </HubTemplate>
  );
}
