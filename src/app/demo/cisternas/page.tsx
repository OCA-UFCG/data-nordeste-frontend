import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { CisternasDashboard } from "@/components/CisternasDashboard/CisternasDashboard";
import { CisternasPageFrame } from "@/components/CisternasDashboard/CisternasPageFrame";
import { CISTERNAS_LEAD } from "@/components/CisternasDashboard/cisternasTexts";
import { CISTERNAS_MACROTHEME } from "@/components/CisternasDashboard/cisternasTheme";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadCisternasPanelContent } from "@/features/panels/cisternas/cisternasContent";
import {
  CISTERNAS_YEAR_RANGE,
  emptyCisternasPanel,
  loadCisternasPanel,
} from "@/features/panels/cisternas/cisternasPanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Cisternas (demonstração)",
    description:
      "Protótipo responsivo do painel de Cisternas com dados da SESAN por município.",
    path: "/demo/cisternas",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadCisternasPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "cisternas_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout da Saúde: capa, painel, "Saiba mais" e relacionados. Sem o banco,
// os cards mostram o erro com "Tentar de novo" em vez de derrubar a página.
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// padrão e some só a seção de relacionados.
export default async function CisternasDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(
    await searchParams,
    CISTERNAS_YEAR_RANGE,
  );
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadCisternasPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? CISTERNAS_MACROTHEME;

  return (
    <HubTemplate>
      <CisternasPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || CISTERNAS_LEAD}
        updatedAt={content?.panel.date}
      >
        <CisternasDashboard
          data={panel ?? emptyCisternasPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </CisternasPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
