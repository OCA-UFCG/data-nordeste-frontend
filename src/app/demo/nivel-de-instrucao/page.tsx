import type { Metadata } from "next";
import { NivelInstrucaoDashboard } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard";
import { NivelInstrucaoPageFrame } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoPageFrame";
import { NIVEL_INSTRUCAO_LEAD } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_INSTRUCAO_MACROTHEME } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NivelInstrucaoVisaoTabs } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadNivelInstrucaoPanelContent } from "@/features/panels/nivelInstrucao/nivelInstrucaoContent";
import { NIVEL_INSTRUCAO_YEAR_RANGE } from "@/features/panels/nivelInstrucao/nivelInstrucaoRows";
import {
  emptyNivelInstrucaoTab,
  loadNivelInstrucaoTab,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";
import {
  type NivelInstrucaoVisao,
  parseNivelInstrucaoVisao,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoVisao";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type SearchParams,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Nível de Instrução (demonstração)",
    description:
      "Protótipo responsivo do painel de Nível de Instrução com gráficos nativos.",
    path: "/demo/nivel-de-instrucao",
  }),
  robots: { index: false, follow: false },
};

// A aba (`?visao=`) e os filtros vêm da URL: a página fica dinâmica, como os
// outros painéis demo.
export const dynamic = "force-dynamic";

// Só a aba aberta consulta o banco. Para quem visita, a causa técnica
// (túnel, DATA_DB_URL) fica no console.error e os cards mostram o erro com
// "Tentar de novo".
const loadTab = async (
  visao: NivelInstrucaoVisao,
  filters: TerritorialFilters,
) => {
  try {
    return {
      tab: await loadNivelInstrucaoTab(queryDataDb, visao, filters),
      failed: false,
    };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "nivel_instrucao_demo_query_failed",
        visao,
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return { tab: emptyNivelInstrucaoTab(visao, filters), failed: true };
  }
};

// Casca do painel: capa, abas, a aba aberta, "Saiba mais" e relacionados.
// INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
// padrão e some só a seção de relacionados.
export default async function NivelInstrucaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const visao = parseNivelInstrucaoVisao(params);
  const filters = parseTerritorialFilters(params, NIVEL_INSTRUCAO_YEAR_RANGE);
  const [content, loaded] = await Promise.all([
    loadNivelInstrucaoPanelContent(),
    loadTab(visao, filters),
  ]);
  const macroTheme = content?.panel.macroTheme ?? NIVEL_INSTRUCAO_MACROTHEME;

  return (
    <HubTemplate>
      <NivelInstrucaoPageFrame
        macroTheme={macroTheme}
        lead={content?.panel.abovePanelDescription || NIVEL_INSTRUCAO_LEAD}
        updatedAt={content?.panel.date}
      >
        <NivelInstrucaoVisaoTabs active={loaded.tab.visao} />
        <NivelInstrucaoDashboard
          tab={loaded.tab}
          failed={loaded.failed}
          catalogHref={getCatalogHref(macroTheme)}
          macroTheme={macroTheme}
          updatedAt={formatPanelUpdatedAt(content?.panel.date)}
        />
      </NivelInstrucaoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
