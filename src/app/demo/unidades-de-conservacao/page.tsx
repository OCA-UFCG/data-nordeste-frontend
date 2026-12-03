import type { Metadata } from "next";
import { ConservacaoPageFrame } from "@/components/ConservacaoDashboard/ConservacaoPageFrame";
import { ConservacaoUnidadeDashboard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeDashboard";
import { CONSERVACAO_LEAD } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_MACROTHEME } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ConservacaoEmPreparacao,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { getCatalogHref } from "@/components/Panel/texts/PanelTexts";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadConservacaoPanelContent } from "@/features/panels/conservacao/conservacaoContent";
import {
  emptyConservacaoUnidadePanel,
  loadConservacaoUnidadePanel,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";
import { parseUcParam } from "@/features/panels/conservacao/conservacaoUnidadeParams";
import {
  type ConservacaoVisao,
  parseConservacaoVisao,
} from "@/features/panels/conservacao/conservacaoVisao";
import type { SearchParams } from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import { readGeodataJson } from "@/lib/geodataReader";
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

// Para quem visita: a causa técnica (túnel, DATA_DB_URL) fica no console.error,
// e os cards mostram o erro com "Tentar de novo".
const loadUnidadeTab = async (uc: string | null) => {
  try {
    return {
      data: await loadConservacaoUnidadePanel(queryDataDb, uc, readGeodataJson),
      failed: false,
    };
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "conservacao_unidade_query_failed",
        uc,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return { data: emptyConservacaoUnidadePanel(uc), failed: true };
  }
};

// Só a aba aberta consulta o banco: a Visão geral não paga pela por unidade.
const loadVisao = (visao: ConservacaoVisao, params: SearchParams) =>
  visao === "unidade" ? loadUnidadeTab(parseUcParam(params.uc)) : null;

// Casca do painel: capa, abas, a aba aberta, "Saiba mais" e relacionados.
// A Visão geral entra no PR dela; até lá, a aba mostra que está em
// preparação. INTENTIONAL: a capa usa sempre o `CONSERVACAO_LEAD`
// (decisão de 02/12/2026); o Contentful dá só a data e os relacionados.
export default async function ConservacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const visao = parseConservacaoVisao(params);
  const [content, unidade] = await Promise.all([
    loadConservacaoPanelContent(),
    loadVisao(visao, params),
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
        {unidade ? (
          <ConservacaoUnidadeDashboard
            data={unidade.data}
            failed={unidade.failed}
            catalogHref={getCatalogHref(macroTheme)}
          />
        ) : (
          <ConservacaoEmPreparacao />
        )}
      </ConservacaoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
