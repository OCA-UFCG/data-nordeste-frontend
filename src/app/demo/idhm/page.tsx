import type { Metadata } from "next";
import { IdhmDashboard } from "@/components/IdhmDashboard/IdhmDashboard";
import { IdhmPageFrame } from "@/components/IdhmDashboard/IdhmPageFrame";
import { IDHM_LEAD } from "@/components/IdhmDashboard/idhmTexts";
import { IDHM_MACROTHEME } from "@/components/IdhmDashboard/idhmTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadIdhmPanelContent } from "@/features/panels/idhm/idhmContent";
import {
  emptyIdhmPanel,
  IDHM_YEAR_RANGE,
  loadIdhmPanel,
} from "@/features/panels/idhm/idhmPanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel do IDHM (demonstração)",
    description:
      "Protótipo responsivo do painel do Índice de Desenvolvimento Humano Municipal (IDHM) com gráficos nativos.",
    path: "/demo/idhm",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadIdhmPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "idhm_demo_query_failed",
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
export default async function IdhmDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(await searchParams, IDHM_YEAR_RANGE);
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadIdhmPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? IDHM_MACROTHEME;

  return (
    <HubTemplate>
      <IdhmPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || IDHM_LEAD}
        updatedAt={content?.panel.date}
      >
        <IdhmDashboard
          data={panel ?? emptyIdhmPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </IdhmPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
