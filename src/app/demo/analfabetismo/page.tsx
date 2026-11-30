import type { Metadata } from "next";
import { AnalfabetismoDashboard } from "@/components/AnalfabetismoDashboard/AnalfabetismoDashboard";
import { AnalfabetismoPageFrame } from "@/components/AnalfabetismoDashboard/AnalfabetismoPageFrame";
import { ANALFABETISMO_LEAD } from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { ANALFABETISMO_MACROTHEME } from "@/components/AnalfabetismoDashboard/analfabetismoTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadAnalfabetismoPanelContent } from "@/features/panels/analfabetismo/analfabetismoContent";
import {
  ANALFABETISMO_YEAR_RANGE,
  emptyAnalfabetismoPanel,
  loadAnalfabetismoPanel,
} from "@/features/panels/analfabetismo/analfabetismoPanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Analfabetismo (demonstração)",
    description:
      "Protótipo responsivo do painel de Analfabetismo com gráficos nativos.",
    path: "/demo/analfabetismo",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadAnalfabetismoPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "analfabetismo_demo_query_failed",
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
export default async function AnalfabetismoDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(
    await searchParams,
    ANALFABETISMO_YEAR_RANGE,
  );
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadAnalfabetismoPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? ANALFABETISMO_MACROTHEME;

  return (
    <HubTemplate>
      <AnalfabetismoPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || ANALFABETISMO_LEAD}
        updatedAt={content?.panel.date}
      >
        <AnalfabetismoDashboard
          data={panel ?? emptyAnalfabetismoPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </AnalfabetismoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
