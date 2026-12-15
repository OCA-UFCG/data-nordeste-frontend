import type { Metadata } from "next";
import { EXPORTACAO_ICON } from "@/components/ExportacaoDashboard/exportacaoTheme";
import { ImportacaoDashboard } from "@/components/ImportacaoDashboard/ImportacaoDashboard";
import {
  IMPORTACAO_LEAD,
  IMPORTACAO_MACROTHEME,
  IMPORTACAO_PANEL_ID,
  IMPORTACAO_SAIBA_MAIS_PARAGRAPHS,
  IMPORTACAO_SAIBA_MAIS_SUMMARY,
  IMPORTACAO_SAIBA_MAIS_TITLE,
  IMPORTACAO_TITLE,
} from "@/components/ImportacaoDashboard/importacaoTexts";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { EXPORTACAO_FALLBACK_PERIODOS } from "@/features/panels/exportacao/exportacaoFilters";
import { loadExportacaoSecoes } from "@/features/panels/exportacao/exportacaoPeriodos";
import { parseImportacaoFilters } from "@/features/panels/importacao/importacaoFilters";
import {
  emptyImportacaoPanel,
  loadImportacaoPanel,
} from "@/features/panels/importacao/importacaoPanel";
import { loadImportacaoPeriodos } from "@/features/panels/importacao/importacaoRows";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Importação (demonstração)",
    description:
      "Protótipo responsivo do painel de importação do Nordeste com gráficos nativos.",
    path: "/demo/importacao",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

// Meses com dado e seções primeiro: o filtro pedido só vale dentro deles.
const loadPanel = async (params: SearchParams) => {
  const [periodos, secoes] = await Promise.all([
    loadImportacaoPeriodos(queryDataDb, new Date()),
    loadExportacaoSecoes(queryDataDb),
  ]);
  const filters = parseImportacaoFilters(params, periodos);

  return loadImportacaoPanel(queryDataDb, filters, periodos, secoes);
};

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
// Sem o banco, os filtros usam os anos conhecidos da matview (os mesmos da
// exportação).
const loadPanelOrEmpty = async (params: SearchParams) => {
  try {
    return { panel: await loadPanel(params), failed: false };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "importacao_demo_query_failed",
        params,
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    const periodos = EXPORTACAO_FALLBACK_PERIODOS;
    const filters = parseImportacaoFilters(params, periodos);

    return { panel: emptyImportacaoPanel(filters, periodos), failed: true };
  }
};

// Mesmo layout dos outros painéis nativos: capa, painel, "Saiba mais" e
// relacionados. INTENTIONAL: o título da capa é o do painel nas duas abas.
export default async function ImportacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [{ panel, failed }, content] = await Promise.all([
    loadPanelOrEmpty(await searchParams),
    loadDemoPanelContent(IMPORTACAO_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? IMPORTACAO_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="pib"
        icon={EXPORTACAO_ICON}
        title={IMPORTACAO_TITLE}
        lead={content?.panel.abovePanelDescription || IMPORTACAO_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <ImportacaoDashboard
        data={panel}
        failed={failed}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="pib"
        title={IMPORTACAO_SAIBA_MAIS_TITLE}
        summary={IMPORTACAO_SAIBA_MAIS_SUMMARY}
        paragraphs={[...IMPORTACAO_SAIBA_MAIS_PARAGRAPHS]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
