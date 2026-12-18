import type { Metadata } from "next";
import HubTemplate from "@/templates/HubTemplate";
import PageHeader from "@/components/PageHeader/PageHeader";
import { TutorialVideoList } from "@/components/TutorialVideos/TutorialVideoList";
import { TutorialPlayer } from "@/components/TutorialVideos/TutorialPlayer";
import { buildMetadata } from "@/config/seo";
import {
  TUTORIAL_VIDEOS,
  findTutorialVideoIndex,
  getNextTutorialVideo,
} from "@/features/tutorials/videos";
import { getContent } from "@/utils/contentful";
import { TUTORIALS_PAGE_QUERY } from "@/utils/queries";
import type { IPageHeader } from "@/utils/interfaces";

export const metadata: Metadata = buildMetadata({
  title: "Vídeos tutoriais",
  description:
    "Aprenda a usar o Data Nordeste com vídeos curtos, passo a passo: dados por município, catálogo, painéis, filtros e downloads.",
  path: "/tutoriais",
});

interface ITutorialsPageContent {
  pageHeadersCollection: { items: IPageHeader[] };
}

// INTENTIONAL: used while the "tutoriais" pageHeaders entry (with the banner
// photo) does not exist in Contentful, so the page never renders headless.
const FALLBACK_TUTORIALS_HEADER: IPageHeader = {
  title: "Vídeos tutoriais",
  subtitle: "Aprenda a usar o Data Nordeste com vídeos curtos, passo a passo.",
};

export default async function TutorialsPage({
  searchParams,
}: {
  searchParams: Promise<{ video?: string }>;
}) {
  const [{ video: slug }, { pageHeadersCollection }] = await Promise.all([
    searchParams,
    getContent<ITutorialsPageContent>(TUTORIALS_PAGE_QUERY),
  ]);
  const header = pageHeadersCollection.items[0] ?? FALLBACK_TUTORIALS_HEADER;
  const currentIndex = findTutorialVideoIndex(TUTORIAL_VIDEOS, slug);

  return (
    <HubTemplate>
      <PageHeader content={header} />
      {/* As in the Figma, the list has a fixed width and the player takes the
          rest. Beyond 1440px the grey column grows by the header's side margin,
          so the list stays aligned with the logo and the grey reaches the edge. */}
      <div className="flex w-full flex-col lg:flex-row">
        <div className="order-2 bg-grey-100 lg:order-1 lg:flex lg:w-[calc(max(0px,(100%-1440px)/2)+545px)] lg:shrink-0 lg:justify-end lg:border-r lg:border-grey-200">
          <div className="w-full lg:w-[545px]">
            <TutorialVideoList
              videos={TUTORIAL_VIDEOS}
              currentIndex={currentIndex}
            />
          </div>
        </div>
        <div className="order-1 min-w-0 flex-1 bg-white px-6 py-8 lg:order-2 lg:pr-20">
          <TutorialPlayer
            video={TUTORIAL_VIDEOS[currentIndex]}
            nextVideo={getNextTutorialVideo(TUTORIAL_VIDEOS, currentIndex)}
            position={currentIndex + 1}
            total={TUTORIAL_VIDEOS.length}
          />
        </div>
      </div>
    </HubTemplate>
  );
}
