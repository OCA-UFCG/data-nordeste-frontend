import { ExportacaoDashboard } from "@/components/ExportacaoDashboard/ExportacaoDashboard";
import {
  EXPORTACAO_LEAD,
  EXPORTACAO_MACROTHEME,
  EXPORTACAO_TITLE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import {
  defaultExportacaoFilters,
  EXPORTACAO_FALLBACK_PERIODOS,
} from "@/features/panels/exportacao/exportacaoFilters";
import { emptyExportacaoPanel } from "@/features/panels/exportacao/exportacaoPanel";
import HubTemplate from "@/templates/HubTemplate";

// A própria página, com os cards em esqueleto: sem banco nem Contentful aqui,
// então valem os textos do Figma e os meses conhecidos da última carga.
export default function ExportacaoDemoLoading() {
  const periodos = EXPORTACAO_FALLBACK_PERIODOS;

  return (
    <HubTemplate>
      <p role="status" className="sr-only">
        Carregando o painel de Exportação…
      </p>
      <ProtoCover
        tone="pib"
        icon={EXPORTACAO_ICON}
        title={EXPORTACAO_TITLE}
        lead={EXPORTACAO_LEAD}
        macroTheme={EXPORTACAO_MACROTHEME}
      />
      <ExportacaoDashboard
        data={emptyExportacaoPanel(
          defaultExportacaoFilters(periodos),
          periodos,
        )}
        loading
        catalogHref={getCatalogHref(EXPORTACAO_MACROTHEME)}
      />
    </HubTemplate>
  );
}
