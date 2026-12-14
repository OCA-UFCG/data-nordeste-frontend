import type { Metadata } from "next";
import { FneDashboard } from "@/components/FneDashboard/FneDashboard";
import {
  FNE_ABOUT_PANEL,
  FNE_ICON_NAME,
  FNE_LEAD,
  FNE_MACROTHEME,
  FNE_SAIBA_MAIS_SUMMARY,
  FNE_SAIBA_MAIS_TITLE,
  FNE_TITLE,
  FNE_WHAT_IS,
} from "@/components/FneDashboard/fnePanelTexts";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadFnePanelContent } from "@/features/panels/fne/fneContent";
import {
  type FneFilters,
  parseFneFilters,
} from "@/features/panels/fne/fneFilters";
import { emptyFnePanel, loadFnePanel } from "@/features/panels/fne/fnePanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel do FNE (demonstração)",
    description:
      "Protótipo responsivo do painel de contratações do Fundo Constitucional de Financiamento do Nordeste, com mapa por município e gráficos nativos.",
    path: "/demo/fne",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL, schema só no gamma)
// fica no console.error; os cards mostram "Tentar de novo".
const loadPanelOrEmpty = async (filters: FneFilters) => {
  try {
    return { panel: await loadFnePanel(queryDataDb, filters), failed: false };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "fne_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return { panel: emptyFnePanel(filters), failed: true };
  }
};

// Mesmo layout dos outros painéis nativos: capa, painel, "Saiba mais" e
// relacionados. INTENTIONAL: o título da capa é o do painel nas duas abas.
export default async function FneDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseFneFilters(await searchParams);
  const [{ panel, failed }, content] = await Promise.all([
    loadPanelOrEmpty(filters),
    loadFnePanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? FNE_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="fne"
        icon={FNE_ICON_NAME}
        title={FNE_TITLE}
        lead={content?.panel.abovePanelDescription || FNE_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <FneDashboard
        data={panel}
        failed={failed}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="fne"
        title={FNE_SAIBA_MAIS_TITLE}
        summary={FNE_SAIBA_MAIS_SUMMARY}
        paragraphs={[...FNE_WHAT_IS, ...FNE_ABOUT_PANEL]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
