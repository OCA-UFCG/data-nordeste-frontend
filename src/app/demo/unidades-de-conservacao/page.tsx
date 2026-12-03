import type { Metadata } from "next";
import { ConservacaoPageFrame } from "@/components/ConservacaoDashboard/ConservacaoPageFrame";
import { CONSERVACAO_LEAD } from "@/components/ConservacaoDashboard/conservacaoTexts";
import { CONSERVACAO_MACROTHEME } from "@/components/ConservacaoDashboard/conservacaoTheme";
import {
  ConservacaoEmPreparacao,
  ConservacaoVisaoTabs,
} from "@/components/ConservacaoDashboard/ConservacaoVisaoTabs";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import { buildMetadata } from "@/config/seo";
import { loadConservacaoPanelContent } from "@/features/panels/conservacao/conservacaoContent";
import { parseConservacaoVisao } from "@/features/panels/conservacao/conservacaoVisao";
import type { SearchParams } from "@/features/panels/territorialFilters";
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

// Casca do painel: capa, abas, a aba aberta, "Saiba mais" e relacionados.
// As duas visões entram cada uma no seu PR; até lá, a aba mostra que está
// em preparação. INTENTIONAL: a capa usa sempre o `CONSERVACAO_LEAD`
// (decisão de 02/12/2026); o Contentful dá só a data e os relacionados.
export default async function ConservacaoDemoPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const visao = parseConservacaoVisao(await searchParams);
  const content = await loadConservacaoPanelContent();

  return (
    <HubTemplate>
      <ConservacaoPageFrame
        macroTheme={content?.panel.macroTheme ?? CONSERVACAO_MACROTHEME}
        lead={CONSERVACAO_LEAD}
        updatedAt={content?.panel.date}
      >
        <ConservacaoVisaoTabs active={visao} />
        <ConservacaoEmPreparacao />
      </ConservacaoPageFrame>
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
}
