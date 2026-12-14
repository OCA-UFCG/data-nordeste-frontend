import type { Metadata } from "next";
import { ImunizacaoDashboard } from "@/components/ImunizacaoDashboard/ImunizacaoDashboard";
import {
  IMUNIZACAO_LEAD,
  IMUNIZACAO_MACROTHEME,
  IMUNIZACAO_PANEL_ID,
  IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS,
  IMUNIZACAO_SAIBA_MAIS_SUMMARY,
  IMUNIZACAO_SAIBA_MAIS_TITLE,
  IMUNIZACAO_TITLE,
} from "@/components/ImunizacaoDashboard/imunizacaoTexts";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import {
  emptyImunizacaoPanel,
  loadImunizacaoPanel,
} from "@/features/panels/imunizacao/imunizacaoPanel";
import { IMUNIZACAO_YEARS } from "@/features/panels/imunizacao/imunizacaoRows";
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
    title: "Painel de Imunização (demonstração)",
    description:
      "Protótipo responsivo do painel de imunização com gráficos nativos.",
    path: "/demo/imunizacao",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadImunizacaoPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "imunizacao_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout da alfabetização: capa, painel, "Saiba mais" (sempre aberto,
// sem "Ler mais": feedback dos painéis, 12/2026) e relacionados.
// Sem o banco, os cards mostram o erro com "Tentar de novo".
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// do Figma, e some só a seção de relacionados.
export default async function ImunizacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(await searchParams, IMUNIZACAO_YEARS);
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadDemoPanelContent(IMUNIZACAO_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? IMUNIZACAO_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="saude"
        icon="hospital"
        title={IMUNIZACAO_TITLE}
        lead={content?.panel.abovePanelDescription || IMUNIZACAO_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <ImunizacaoDashboard
        data={panel ?? emptyImunizacaoPanel(filters)}
        failed={!panel}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="saude"
        title={IMUNIZACAO_SAIBA_MAIS_TITLE}
        summary={IMUNIZACAO_SAIBA_MAIS_SUMMARY}
        paragraphs={[...IMUNIZACAO_SAIBA_MAIS_PARAGRAPHS]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
