import type { Metadata } from "next";
import { LixoDashboard } from "@/components/LixoDashboard/LixoDashboard";
import {
  LIXO_LEAD,
  LIXO_MACROTHEME,
  LIXO_PANEL_ID,
  LIXO_SAIBA_MAIS_PARAGRAPHS,
  LIXO_SAIBA_MAIS_SUMMARY,
  LIXO_SAIBA_MAIS_TITLE,
  LIXO_TITLE,
} from "@/components/LixoDashboard/lixoTexts";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import {
  emptyLixoPanel,
  loadLixoPanel,
} from "@/features/panels/lixo/lixoPanel";
import { LIXO_YEARS } from "@/features/panels/lixo/lixoRows";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Domicílios por destino do lixo (demonstração)",
    description:
      "Protótipo responsivo do painel de domicílios por destino do lixo com gráficos nativos.",
    path: "/demo/destino-do-lixo",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadLixoPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "lixo_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout da imunização: capa, painel, "Saiba mais" e relacionados.
// Sem o banco, os cards mostram o erro com "Tentar de novo".
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// do Figma, e some só a seção de relacionados.
export default async function LixoDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(await searchParams, LIXO_YEARS);
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadDemoPanelContent(LIXO_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? LIXO_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="infra"
        icon="wrench"
        title={LIXO_TITLE}
        lead={content?.panel.abovePanelDescription || LIXO_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <LixoDashboard
        data={panel ?? emptyLixoPanel(filters)}
        failed={!panel}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="infra"
        title={LIXO_SAIBA_MAIS_TITLE}
        alwaysOpen
        summary={LIXO_SAIBA_MAIS_SUMMARY}
        paragraphs={[...LIXO_SAIBA_MAIS_PARAGRAPHS]}
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
