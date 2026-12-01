import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { MortalidadeDashboard } from "@/components/MortalidadeDashboard/MortalidadeDashboard";
import { MortalidadePageFrame } from "@/components/MortalidadeDashboard/MortalidadePageFrame";
import { MORTALIDADE_LEAD } from "@/components/MortalidadeDashboard/mortalidadeTexts";
import { MORTALIDADE_MACROTHEME } from "@/components/MortalidadeDashboard/mortalidadeTheme";
import { buildMetadata } from "@/config/seo";
import { loadMortalidadePanelContent } from "@/features/panels/mortalidade/mortalidadeContent";
import {
  emptyMortalidadePanel,
  loadMortalidadePanel,
  MORTALIDADE_YEAR_RANGE,
} from "@/features/panels/mortalidade/mortalidadePanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Mortalidade infantil (demonstração)",
    description:
      "Protótipo responsivo do painel de Mortalidade infantil com gráficos nativos.",
    path: "/demo/mortalidade-infantil",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadMortalidadePanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "mortalidade_demo_query_failed",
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
export default async function MortalidadeDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(
    await searchParams,
    MORTALIDADE_YEAR_RANGE,
  );
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadMortalidadePanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? MORTALIDADE_MACROTHEME;

  return (
    <HubTemplate>
      <MortalidadePageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || MORTALIDADE_LEAD}
        updatedAt={content?.panel.date}
      >
        <MortalidadeDashboard
          data={panel ?? emptyMortalidadePanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </MortalidadePageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
