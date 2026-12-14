import type { Metadata } from "next";
import { ExportacaoDashboard } from "@/components/ExportacaoDashboard/ExportacaoDashboard";
import {
  EXPORTACAO_LEAD,
  EXPORTACAO_MACROTHEME,
  EXPORTACAO_PANEL_ID,
  EXPORTACAO_SAIBA_MAIS_PARAGRAPHS,
  EXPORTACAO_SAIBA_MAIS_SUMMARY,
  EXPORTACAO_SAIBA_MAIS_TITLE,
  EXPORTACAO_TITLE,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import {
  EXPORTACAO_FALLBACK_PERIODOS,
  parseExportacaoFilters,
} from "@/features/panels/exportacao/exportacaoFilters";
import {
  emptyExportacaoPanel,
  loadExportacaoPanel,
} from "@/features/panels/exportacao/exportacaoPanel";
import {
  loadExportacaoPeriodos,
  loadExportacaoSecoes,
} from "@/features/panels/exportacao/exportacaoPeriodos";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Exportação (demonstração)",
    description:
      "Protótipo responsivo do painel de exportação do Nordeste com gráficos nativos.",
    path: "/demo/exportacao",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

// Meses com dado e seções primeiro: o filtro pedido só vale dentro deles.
const loadPanel = async (params: SearchParams) => {
  const [periodos, secoes] = await Promise.all([
    loadExportacaoPeriodos(queryDataDb, new Date()),
    loadExportacaoSecoes(queryDataDb),
  ]);
  const filters = parseExportacaoFilters(params, periodos);

  return loadExportacaoPanel(queryDataDb, filters, periodos, secoes);
};

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
// Sem o banco, os filtros usam os meses conhecidos da última carga.
const loadPanelOrEmpty = async (params: SearchParams) => {
  try {
    return { panel: await loadPanel(params), failed: false };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "exportacao_demo_query_failed",
        params,
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    const periodos = EXPORTACAO_FALLBACK_PERIODOS;
    const filters = parseExportacaoFilters(params, periodos);

    return { panel: emptyExportacaoPanel(filters, periodos), failed: true };
  }
};

// Mesmo layout dos outros painéis nativos: capa, painel, "Saiba mais" e
// relacionados. INTENTIONAL: o título da capa é o do painel em todas as abas.
export default async function ExportacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [{ panel, failed }, content] = await Promise.all([
    loadPanelOrEmpty(await searchParams),
    loadDemoPanelContent(EXPORTACAO_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? EXPORTACAO_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="pib"
        icon={EXPORTACAO_ICON}
        title={EXPORTACAO_TITLE}
        lead={content?.panel.abovePanelDescription || EXPORTACAO_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <ExportacaoDashboard
        data={panel}
        failed={failed}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="pib"
        title={EXPORTACAO_SAIBA_MAIS_TITLE}
        summary={EXPORTACAO_SAIBA_MAIS_SUMMARY}
        paragraphs={[...EXPORTACAO_SAIBA_MAIS_PARAGRAPHS]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
