import type { Metadata } from "next";
import { ConservacaoDashboard } from "@/components/ConservacaoDashboard/ConservacaoDashboard";
import { ConservacaoPageFrame } from "@/components/ConservacaoDashboard/ConservacaoPageFrame";
import { CONSERVACAO_LEAD } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_MACROTHEME } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ConservacaoEmPreparacao,
  ConservacaoVisaoPanel,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadConservacaoPanelContent } from "@/features/panels/conservacao/conservacaoContent";
import {
  type ConservacaoFilters,
  parseConservacaoFilters,
} from "@/features/panels/conservacao/conservacaoFilters";
import {
  emptyConservacaoPanel,
  loadConservacaoPanel,
} from "@/features/panels/conservacao/conservacaoPanel";
import { parseConservacaoVisao } from "@/features/panels/conservacao/conservacaoVisao";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import type { SearchParams } from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Painel de Unidades de Conservação (demonstração)",
    description:
      "Protótipo responsivo do painel de Unidades de Conservação com gráficos nativos.",
    path: "/demo/unidades-de-conservacao",
  }),
  robots: { index: false, follow: false },
};

// Cada visão lê os seus filtros da URL (`?visao=`, os da geral, o `uc` da
// por unidade): a página fica dinâmica, como os outros painéis demo.
export const dynamic = "force-dynamic";

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error.
const loadGeral = async (filters: ConservacaoFilters) => {
  try {
    return await loadConservacaoPanel(queryDataDb, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "conservacao_demo_query_failed",
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

// Casca do painel: capa, abas, a aba aberta, "Saiba mais" e relacionados.
// A Visão geral consulta o banco só quando está aberta; sem o banco, os cards
// mostram o erro com "Tentar de novo". A Visão por Unidade entra no seu PR;
// até lá, a aba mostra que está em preparação. INTENTIONAL: a capa usa
// sempre o `CONSERVACAO_LEAD` (decisão de 02/12/2026); o Contentful dá só a
// data e os relacionados.
export default async function ConservacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const visao = parseConservacaoVisao(params);
  const filters = parseConservacaoFilters(params);
  const [geral, content] = await Promise.all([
    visao === "geral" ? loadGeral(filters) : null,
    loadConservacaoPanelContent(),
  ]);
  const macroTheme = content?.panel.macroTheme ?? CONSERVACAO_MACROTHEME;

  return (
    <HubTemplate>
      <ConservacaoPageFrame
        macroTheme={macroTheme}
        lead={CONSERVACAO_LEAD}
        updatedAt={content?.panel.date}
      >
        <ConservacaoVisaoTabs active={visao} />
        {visao === "geral" ? (
          <ConservacaoVisaoPanel active="geral">
            <ConservacaoDashboard
              data={geral ?? emptyConservacaoPanel(filters)}
              failed={!geral}
              catalogHref={getCatalogHref(macroTheme)}
              macroTheme={macroTheme}
              updatedAt={formatPanelUpdatedAt(content?.panel.date)}
            />
          </ConservacaoVisaoPanel>
        ) : (
          <ConservacaoEmPreparacao />
        )}
      </ConservacaoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
