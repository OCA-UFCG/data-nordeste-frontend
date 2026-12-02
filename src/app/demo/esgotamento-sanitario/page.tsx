import type { Metadata } from "next";
import { EsgotamentoDashboard } from "@/components/EsgotamentoDashboard/EsgotamentoDashboard";
import { EsgotamentoPageFrame } from "@/components/EsgotamentoDashboard/EsgotamentoPageFrame";
import { ESGOTAMENTO_LEAD } from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_MACROTHEME } from "@/components/EsgotamentoDashboard/esgotamentoTheme";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadEsgotamentoPanelContent } from "@/features/panels/esgotamento/esgotamentoContent";
import {
  emptyEsgotamentoPanel,
  ESGOTAMENTO_YEAR_RANGE,
  loadEsgotamentoPanel,
} from "@/features/panels/esgotamento/esgotamentoPanel";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title:
      "Painel de Domicílios por tipo de esgotamento sanitário (demonstração)",
    description:
      "Protótipo responsivo do painel de esgotamento sanitário com gráficos nativos.",
    path: "/demo/esgotamento-sanitario",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadEsgotamentoPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "esgotamento_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout da Saúde: capa, painel, "Saiba mais" e relacionados. Sem o
// banco, os cards mostram o erro com "Tentar de novo" em vez de derrubar a
// página. INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de
// abertura do Figma e some só a seção de relacionados.
export default async function EsgotamentoDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(
    await searchParams,
    ESGOTAMENTO_YEAR_RANGE,
  );
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadEsgotamentoPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? ESGOTAMENTO_MACROTHEME;

  return (
    <HubTemplate>
      <EsgotamentoPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || ESGOTAMENTO_LEAD}
        updatedAt={content?.panel.date}
      >
        <EsgotamentoDashboard
          data={panel ?? emptyEsgotamentoPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </EsgotamentoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
