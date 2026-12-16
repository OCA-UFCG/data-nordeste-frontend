import HubTemplate from "@/templates/HubTemplate";
import { MacroThemeBanner } from "@/components/MacroThemeBanner/MacroThemeBanner";
import {
  IPageHeader,
  IPreviewCards,
  IPublication,
  MacroTheme,
  SectionHeader,
} from "@/utils/interfaces";
import { notFound } from "next/navigation";
import { getContent } from "@/utils/contentful";
import { MACROTHEME_PAGE_QUERY } from "@/utils/queries";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import PreviewContent from "@/components/PreviewSection/PreviewContent";
import { MacroThemeTabs } from "@/components/MacroThemeTabs/MacroThemeTabs";
import { ANALYSES_TAB_POST_TYPES } from "@/features/posts/postTypes";
import {
  experimentalPosts,
  experimentalPreviewCards,
} from "@/features/experimental/panels";
import { hasAnalysesTab } from "@/features/macrothemes/constants";

export interface IMacroThemePageContent {
  themeCollection: { items: MacroTheme[] };
  postCollection: { items: IPublication[] };
  sectionHeadCollection: { items: SectionHeader[] };
  pageHeadersCollection: { items: IPageHeader[] };
  previewCardsCollection: { items: IPreviewCards[] };
}

const SECTION_HEADER_IDS = {
  dashboards: "dataPanels",
  datastories: "dataNarrative",
  publications: "publications",
  analyses: "analyses",
} as const;

/**
 * Página de um macrotema. `experimental` troca só os painéis, na aba e
 * nos links dos indicadores: saem os do Power BI, entram os de /demo.
 *
 * @example <MacroThemePage slug="saude" experimental />
 */
export async function MacroThemePage({
  slug,
  experimental = false,
}: {
  slug: string;
  experimental?: boolean;
}) {
  // LEGACY: public macrotheme URLs use hyphens, while Contentful stores the IDs
  // with underscores. Keep this normalization or shared links will stop loading.
  const normalizedSlug = slug.replace(/-/g, "_");

  const {
    themeCollection,
    previewCardsCollection,
    sectionHeadCollection,
    pageHeadersCollection,
    postCollection,
  }: IMacroThemePageContent = await getContent(MACROTHEME_PAGE_QUERY, {
    slug: normalizedSlug,
  });

  const theme = themeCollection.items?.[0];
  if (!theme) notFound();

  const postsByThemeHref = `/explore?category=${encodeURIComponent(theme.sys.id)}&type_in=newsletter,additional-content&page=1`;
  const dashboardsHref = experimental
    ? "/demo"
    : `/explore?category=${encodeURIComponent(theme.sys.id)}&page=1`;
  const datastoriesHref = `/explore?category=${encodeURIComponent(theme.sys.id)}&type_in=data-story&page=1`;

  const publicacoes = postCollection.items.filter(
    (post) => post.type === "newsletter" || post.type === "additional-content",
  );

  const panels = postCollection.items.filter(
    (post) => post.type === "data-panel",
  );
  const dashboards = experimental ? experimentalPosts(panels) : panels;

  const previewCards = experimental
    ? experimentalPreviewCards(previewCardsCollection.items)
    : previewCardsCollection.items;

  const datastories = postCollection.items.filter(
    (post) => post.type === "data-story",
  );

  const analyses = postCollection.items.filter((post) =>
    ANALYSES_TAB_POST_TYPES.includes(post.type),
  );

  const pageHeadersById = new Map(
    pageHeadersCollection.items
      .filter((item): item is IPageHeader & { id: string } => Boolean(item?.id))
      .map((item) => [item.id, item]),
  );

  const dashboardsHeader = pageHeadersById.get(SECTION_HEADER_IDS.dashboards);
  const datastoriesHeader = pageHeadersById.get(SECTION_HEADER_IDS.datastories);
  const publicationsHeader = pageHeadersById.get(
    SECTION_HEADER_IDS.publications,
  );
  const analysesHeader = pageHeadersById.get(SECTION_HEADER_IDS.analyses);

  // IMPORTANT: `theme.id` is the editorial id ("cultura"); `sys.id` is
  // Contentful's random entry id and never matches the opt-out list.
  const showAnalysesTab = hasAnalysesTab(theme.id);

  return (
    <HubTemplate>
      <MacroThemeBanner content={theme} />

      {!!previewCardsCollection?.items?.length && (
        <section className="w-full bg-white">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-20">
            <div className="flex flex-col pt-10 lg:pt-16 items-center [&>div:nth-child(2)]:mt-[28px]">
              <PreviewContent
                cards={previewCards}
                header={sectionHeadCollection.items.find(
                  (sec: SectionHeader) => sec.id == "preview",
                )}
              />
            </div>
          </div>
        </section>
      )}

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-20 mt-12 pb-10 pt-0">
        {!!theme.articleTitle && (
          <h2 className="text-xl lg:text-3xl font-semibold">
            {theme.articleTitle}
          </h2>
        )}

        {!!theme.article?.json && (
          <div className="mt-4 prose prose-lg max-w-none">
            {documentToReactComponents(theme.article.json)}
          </div>
        )}
      </div>

      <section className="w-full bg-[#F8F7F8]">
        <MacroThemeTabs
          dashboards={dashboards}
          datastories={datastories}
          publicacoes={publicacoes}
          analyses={analyses}
          showAnalysesTab={showAnalysesTab}
          headers={{
            dashboards: dashboardsHeader,
            datastories: datastoriesHeader,
            publications: publicationsHeader,
            analyses: analysesHeader,
          }}
          urls={{
            dashboardsHref,
            datastoriesHref,
            postsByThemeHref,
          }}
        />
      </section>
    </HubTemplate>
  );
}
