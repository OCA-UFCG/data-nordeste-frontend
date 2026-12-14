import type { Metadata } from "next";
import { CagedDashboard } from "@/components/CagedDashboard/CagedDashboard";
import {
  CAGED_LEAD,
  CAGED_MACROTHEME,
  CAGED_PANEL_ID,
  CAGED_SAIBA_MAIS_PARAGRAPHS,
  CAGED_SAIBA_MAIS_SUMMARY,
  CAGED_SAIBA_MAIS_TITLE,
  CAGED_TITLE,
} from "@/components/CagedDashboard/cagedTexts";
import { CAGED_ICON } from "@/components/CagedDashboard/cagedTheme";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import {
  CAGED_FALLBACK_PERIODOS,
  parseCagedFilters,
} from "@/features/panels/caged/cagedFilters";
import {
  emptyCagedPanel,
  loadCagedPanel,
} from "@/features/panels/caged/cagedPanel";
import { loadCagedPeriodos } from "@/features/panels/caged/cagedPeriodos";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel do CAGED (demonstração)",
    description:
      "Protótipo responsivo do painel de emprego formal (Novo CAGED) do Nordeste com gráficos nativos.",
    path: "/demo/caged",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

// Meses com dado primeiro: o filtro pedido só vale dentro deles.
const loadPanel = async (params: SearchParams) => {
  const periodos = await loadCagedPeriodos(queryDataDb);
  const filters = parseCagedFilters(params, periodos);

  return loadCagedPanel(queryDataDb, filters, periodos);
};

// Para quem visita: a causa técnica (túnel, DATA_DB_URL, views que ainda não
// existem no beta e na prod) fica no console.error. Sem o banco, os filtros
// usam os meses conhecidos da última carga.
const loadPanelOrEmpty = async (params: SearchParams) => {
  try {
    return { panel: await loadPanel(params), failed: false };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "caged_demo_query_failed",
        params,
        message: error instanceof Error ? error.message : String(error),
      }),
    );
    const periodos = CAGED_FALLBACK_PERIODOS;
    const filters = parseCagedFilters(params, periodos);

    return { panel: emptyCagedPanel(filters, periodos), failed: true };
  }
};

// Mesmo layout dos outros painéis nativos: capa, painel, "Saiba mais" e
// relacionados. INTENTIONAL: o título da capa é o do painel em todas as abas.
export default async function CagedDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [{ panel, failed }, content] = await Promise.all([
    loadPanelOrEmpty(await searchParams),
    loadDemoPanelContent(CAGED_PANEL_ID),
  ]);
  const macroTheme = content?.panel.macroTheme ?? CAGED_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="pib"
        icon={CAGED_ICON}
        title={CAGED_TITLE}
        lead={content?.panel.abovePanelDescription || CAGED_LEAD}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <CagedDashboard
        data={panel}
        failed={failed}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="pib"
        title={CAGED_SAIBA_MAIS_TITLE}
        summary={CAGED_SAIBA_MAIS_SUMMARY}
        paragraphs={[...CAGED_SAIBA_MAIS_PARAGRAPHS]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
