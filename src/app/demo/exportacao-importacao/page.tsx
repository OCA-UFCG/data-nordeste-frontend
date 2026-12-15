import type { Metadata } from "next";
import { BalancaDashboard } from "@/components/BalancaDashboard/BalancaDashboard";
import {
  BALANCA_LEAD,
  BALANCA_MACROTHEME,
  BALANCA_PANEL_ID,
  BALANCA_SAIBA_MAIS_PARAGRAPHS,
  BALANCA_SAIBA_MAIS_SUMMARY,
  BALANCA_SAIBA_MAIS_TITLE,
  BALANCA_TITLE,
} from "@/components/BalancaDashboard/balancaTexts";
import { BALANCA_ICON } from "@/components/BalancaDashboard/balancaTheme";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { parseBalancaFilters } from "@/features/panels/balanca/balancaFilters";
import {
  emptyBalancaPanel,
  loadBalancaPanel,
} from "@/features/panels/balanca/balancaPanel";
import { EXPORTACAO_FALLBACK_PERIODOS } from "@/features/panels/exportacao/exportacaoFilters";
import { loadExportacaoPeriodos } from "@/features/panels/exportacao/exportacaoPeriodos";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel Exportação vs. Importação (demonstração)",
    description:
      "Protótipo responsivo do painel da balança comercial do Nordeste com gráficos nativos.",
    path: "/demo/exportacao-importacao",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

// Os meses com dado vêm da exportação: as duas operações têm a mesma carga.
const loadPanel = async (params: SearchParams) => {
  const periodos = await loadExportacaoPeriodos(queryDataDb, new Date());
  const filters = parseBalancaFilters(params, periodos);

  return loadBalancaPanel(queryDataDb, filters, periodos);
};

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
// Sem o banco, os filtros usam os anos conhecidos da última carga.
const loadPanelOrEmpty = async (params: SearchParams) => {
  try {
    return { panel: await loadPanel(params), failed: false };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "balanca_demo_query_failed",
        params,
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    const periodos = EXPORTACAO_FALLBACK_PERIODOS;

    return {
      panel: emptyBalancaPanel(parseBalancaFilters(params, periodos), periodos),
      failed: true,
    };
  }
};

// Mesmo layout dos outros painéis nativos: capa, painel, "Saiba mais" e
// relacionados.
export default async function BalancaDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [{ panel, failed }, content] = await Promise.all([
    loadPanelOrEmpty(await searchParams),
    loadDemoPanelContent(BALANCA_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? BALANCA_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="pib"
        icon={BALANCA_ICON}
        title={BALANCA_TITLE}
        lead={content?.panel.abovePanelDescription || BALANCA_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <BalancaDashboard
        data={panel}
        failed={failed}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      {/* Revisão de conteúdo (Lucianna, 11/12): texto todo à vista, sem "Ler
          mais", como no Perfil e na Alfabetização. */}
      <ProtoSaibaMais
        tone="pib"
        title={BALANCA_SAIBA_MAIS_TITLE}
        summary={BALANCA_SAIBA_MAIS_SUMMARY}
        paragraphs={[...BALANCA_SAIBA_MAIS_PARAGRAPHS]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
