import { AlfabetizacaoDashboard } from "@/components/AlfabetizacaoDashboard/AlfabetizacaoDashboard";
import {
  ALFABETIZACAO_MACROTHEME,
  ALFABETIZACAO_TEXTS,
} from "@/components/AlfabetizacaoDashboard/alfabetizacaoTexts";
import {
  getCatalogHref,
  getMacroThemeHref,
} from "@/components/Panel/texts/PanelTexts";
import { ProtoCover } from "@/components/ProtoPanel/ProtoCover";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";
import { RelatedPanelsSection } from "@/components/RelatedPanelsSection/RelatedPanelsSection";
import {
  ALFABETIZACAO_GRUPOS,
  type AlfabetizacaoGrupo,
  type AlfabetizacaoGrupoId,
} from "@/features/panels/alfabetizacao/alfabetizacaoGrupos";
import {
  emptyAlfabetizacaoPanel,
  loadAlfabetizacaoPanel,
} from "@/features/panels/alfabetizacao/alfabetizacaoPanel";
import { loadDemoPanelContent } from "@/features/panels/panelContent";
import { formatPanelUpdatedAt } from "@/features/panels/panelUpdatedAt";
import {
  parseTerritorialFilters,
  type TerritorialFilters,
} from "@/features/panels/territorialFilters";
import { queryDataDb } from "@/lib/dataDb";
import HubTemplate from "@/templates/HubTemplate";

const loadPanel = async (
  grupo: AlfabetizacaoGrupo,
  filters: TerritorialFilters,
) => {
  try {
    return await loadAlfabetizacaoPanel(queryDataDb, grupo, filters);
  } catch (error) {
    console.error(
      JSON.stringify({
        event: "alfabetizacao_demo_query_failed",
        grupo: grupo.id,
        filters,
        message: error instanceof Error ? error.message : String(error),
      }),
    );

    return null;
  }
};

/**
 * Página de demonstração de um painel de alfabetização, no mesmo layout do
 * perfil demográfico: capa, painel, "Saiba mais" e relacionados. Sem o banco,
 * os cards mostram o erro com "Tentar de novo". O "Saiba mais" fica sempre
 * aberto, sem "Ler mais" (feedback dos painéis, 12/2026).
 * INTENTIONAL: sem o Contentful, a capa usa o macrotema e o texto de abertura
 * do Figma, e some só a seção de relacionados.
 *
 * @example <AlfabetizacaoDemoPage grupo="indigena" searchParams={await searchParams} />
 */
export const AlfabetizacaoDemoPage = async ({
  grupo: grupoId,
  searchParams,
}: {
  grupo: AlfabetizacaoGrupoId;
  searchParams: Record<string, string | string[] | undefined>;
}) => {
  const grupo = ALFABETIZACAO_GRUPOS[grupoId];
  const texts = ALFABETIZACAO_TEXTS[grupoId];
  const filters = parseTerritorialFilters(searchParams, grupo.years);
  const [panel, content] = await Promise.all([
    loadPanel(grupo, filters),
    loadDemoPanelContent(grupo.panelId),
  ]);
  const macroTheme = content?.panel.macroTheme ?? ALFABETIZACAO_MACROTHEME;

  return (
    <HubTemplate>
      <ProtoCover
        tone="educacao"
        icon="book"
        title={texts.title}
        lead={content?.panel.abovePanelDescription || texts.lead}
        macroTheme={macroTheme}
        updatedAt={content?.panel.date}
      />
      <AlfabetizacaoDashboard
        grupo={grupoId}
        data={panel ?? emptyAlfabetizacaoPanel(filters)}
        failed={!panel}
        catalogHref={getCatalogHref(macroTheme)}
        macroTheme={macroTheme}
        updatedAt={formatPanelUpdatedAt(content?.panel.date)}
      />
      <ProtoSaibaMais
        tone="educacao"
        title={texts.saibaMaisTitle}
        summary={texts.saibaMaisSummary}
        paragraphs={[...texts.saibaMaisParagraphs]}
        alwaysOpen
        themeHref={getMacroThemeHref(macroTheme)}
      />
      {content ? <RelatedPanelsSection items={content.relatedItems} /> : null}
    </HubTemplate>
  );
};
