import {
  MacroThemePage,
  type IMacroThemePageContent,
} from "@/components/MacroThemePage/MacroThemePage";
import { getContent } from "@/utils/contentful";
import { MACROTHEME_PAGE_QUERY } from "@/utils/queries";
import type { Metadata } from "next";
import { buildMetadata } from "@/config/seo";
import { documentToPlainTextString } from "@contentful/rich-text-plain-text-renderer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = slug.replace(/-/g, "_");
  const { themeCollection }: Pick<IMacroThemePageContent, "themeCollection"> =
    await getContent(MACROTHEME_PAGE_QUERY, {
      slug: normalizedSlug,
    });
  const theme = themeCollection.items?.[0];

  if (!theme) {
    return buildMetadata({
      title: "Macrotema",
      path: `/macrothemes/${slug}`,
    });
  }

  return buildMetadata({
    title: theme.name,
    description:
      theme.description?.json &&
      documentToPlainTextString(theme.description.json),
    path: `/macrothemes/${slug}`,
    images: theme.banner?.url ? [theme.banner.url] : ["/banner.png"],
  });
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <MacroThemePage slug={(await params).slug} />;
}
