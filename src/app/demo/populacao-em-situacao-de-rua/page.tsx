import type { Metadata } from "next";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { RuaDashboard } from "@/components/RuaDashboard/RuaDashboard";
import { RuaPageFrame } from "@/components/RuaDashboard/RuaPageFrame";
import { RUA_LEAD } from "@/components/RuaDashboard/ruaTexts";
import { RUA_MACROTHEME } from "@/components/RuaDashboard/ruaTheme";
import { buildMetadata } from "@/config/seo";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import { loadRuaPanelContent } from "@/features/panels/rua/ruaContent";
import {
  emptyRuaPanel,
  loadRuaPanel,
  RUA_YEAR_RANGE,
} from "@/features/panels/rua/ruaPanel";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de População em situação de rua (demonstração)",
    description:
      "Protótipo responsivo do painel de População em situação de rua no CadÚnico com gráficos nativos.",
    path: "/demo/populacao-em-situacao-de-rua",
  }),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadPanel = async (filters: TerritorialFilters) => {
  try {
    return await loadRuaPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "rua_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Mesmo layout do Saúde: capa, painel, "Saiba mais" e relacionados. Sem o
// banco, os cards mostram o erro com "Tentar de novo" em vez de derrubar a
// página.
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// padrão e some só a seção de relacionados.
export default async function RuaDemoPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filters = parseTerritorialFilters(await searchParams, RUA_YEAR_RANGE);
  const [panel, content] = await Promise.all([
    loadPanel(filters),
    loadRuaPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? RUA_MACROTHEME;

  return (
    <HubTemplate>
      <RuaPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || RUA_LEAD}
        updatedAt={content?.panel.date}
      >
        <RuaDashboard
          data={panel ?? emptyRuaPanel(filters)}
          failed={!panel}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </RuaPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
