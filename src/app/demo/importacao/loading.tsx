import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import { ImportacaoDashboard } from "@/components/ImportacaoDashboard/ImportacaoDashboard";
import {
  IMPORTACAO_LEAD,
  IMPORTACAO_MACROTHEME,
  IMPORTACAO_TITLE,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import {
  defaultExportacaoFilters,
  EXPORTACAO_FALLBACK_PERIODOS,
} from "@/features/panels/exportacao/exportacaoFilters";
import { emptyImportacaoPanel } from "@/features/panels/importacao/importacaoPanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto: sem banco nem Contentful aqui,
// então valem os textos do protótipo e os anos conhecidos da matview.
export default function ImportacaoDemoLoading() {
  const periodos = EXPORTACAO_FALLBACK_PERIODOS;

  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Importação…
      </p>
      <ProtoCover
        tone="pib"
        icon={EXPORTACAO_ICON}
        title={IMPORTACAO_TITLE}
        lead={IMPORTACAO_LEAD}
        macroTheme={IMPORTACAO_MACROTHEME}
      />
      <ImportacaoDashboard
        data={emptyImportacaoPanel(
          { ...defaultExportacaoFilters(periodos), visao: "geral" },
          periodos,
        )}
        loading
        catalogHref={getCatalogHref(IMPORTACAO_MACROTHEME)}
      />
    </HubTemplate>
  );
}
