import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { QuilombolaDashboard } from "@/components/QuilombolaDashboard/QuilombolaDashboard";
import { QuilombolaPageFrame } from "@/components/QuilombolaDashboard/QuilombolaPageFrame";
import { QUILOMBOLA_LEAD } from "@/components/QuilombolaDashboard/quilombolaTexts";
import { QUILOMBOLA_MACROTHEME } from "@/components/QuilombolaDashboard/quilombolaTheme";
import { buildMetadata } from "@/config/seo";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { loadQuilombolaPanelContent } from "@/features/panels/quilombola/quilombolaContent";
import {
  emptyQuilombolaPanel,
  loadQuilombolaPanel,
  QUILOMBOLA_YEAR_RANGE,
} from "@/features/panels/quilombola/quilombolaPanel";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de População quilombola (demonstração)",
    description:
      "Protótipo responsivo do painel de População quilombola com gráficos nativos.",
    path: "/demo/populacao-quilombola",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadQuilombolaPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "quilombola_demo_query_failed",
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
export default async function QuilombolaDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(
    await searchParams,
    QUILOMBOLA_YEAR_RANGE,
  );
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadQuilombolaPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? QUILOMBOLA_MACROTHEME;

  return (
    <HubTemplate>
      <QuilombolaPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || QUILOMBOLA_LEAD}
        updatedAt={content?.panel.date}
      >
        <QuilombolaDashboard
          data={panel ?? emptyQuilombolaPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </QuilombolaPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
