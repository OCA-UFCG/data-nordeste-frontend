import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { SaudeDashboard } from "@/components/SaudeDashboard/SaudeDashboard";
import { SaudePageFrame } from "@/components/SaudeDashboard/SaudePageFrame";
import { SAUDE_LEAD } from "@/components/SaudeDashboard/saudeTexts";
import { SAUDE_MACROTHEME } from "@/components/SaudeDashboard/saudeTheme";
import { buildMetadata } from "@/config/seo";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { loadSaudePanelContent } from "@/features/panels/saude/saudeContent";
import {
  emptySaudePanel,
  loadSaudePanel,
  SAUDE_YEAR_RANGE,
} from "@/features/panels/saude/saudePanel";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Estabelecimentos de saúde (demonstração)",
    description:
      "Protótipo responsivo do painel de Estabelecimentos de saúde com gráficos nativos.",
    path: "/demo/estabelecimentos-de-saude",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadSaudePanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "saude_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout do PIB: capa, painel, "Saiba mais" e relacionados. Sem o banco,
// os cards mostram o erro com "Tentar de novo" em vez de derrubar a página.
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// padrão e some só a seção de relacionados.
export default async function SaudeDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(await searchParams, SAUDE_YEAR_RANGE);
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadSaudePanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? SAUDE_MACROTHEME;

  return (
    <HubTemplate>
      <SaudePageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || SAUDE_LEAD}
        updatedAt={content?.panel.date}
      >
        <SaudeDashboard
          data={panel ?? emptySaudePanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </SaudePageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
