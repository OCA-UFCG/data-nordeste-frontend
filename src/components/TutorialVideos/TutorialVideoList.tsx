import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  buildTutorialVideoHref,
  type TutorialVideo,
} from "@/features/tutorials/videos";
import { TutorialThumbnail } from "@/components/TutorialVideos/TutorialThumbnail";

const TutorialVideoListItem = ({
  video,
  isPlaying,
}: {
  video: TutorialVideo;
  isPlaying: boolean;
}) => (
  <li className="border-b border-grey-200">
    <Link
      href={buildTutorialVideoHref(video.slug)}
      scroll={false}
      aria-current={isPlaying ? "true" : undefined}
      className={cn(
        "flex items-center gap-4 px-6 py-4 transition-colors hover:bg-grey-200 lg:pl-20",
        isPlaying && "bg-grey-200",
      )}
    >
      <TutorialThumbnail video={video} isPlaying={isPlaying} />
      <span className="flex flex-col gap-1">
        <span
          className={cn("text-sm text-grey-1100", isPlaying && "font-bold")}
        >
          {video.title}
        </span>
        <span className="text-xs text-grey-700">{video.category}</span>
      </span>
    </Link>
  </li>
);

export const TutorialVideoList = ({
  videos,
  currentIndex,
}: {
  videos: TutorialVideo[];
  currentIndex: number;
}) => (
  <nav aria-labelledby="tutorial-list-title" className="flex flex-col">
    <div className="flex items-baseline justify-between border-b border-grey-200 px-6 pt-8 pb-6 lg:pl-20">
      <h2 id="tutorial-list-title" className="text-lg font-medium">
        Todos os vídeos
      </h2>
      <span className="text-sm text-grey-700">{videos.length} vídeos</span>
    </div>
    <ul>
      {videos.map((video, index) => (
        <TutorialVideoListItem
          key={video.slug}
          video={video}
          isPlaying={index === currentIndex}
        />
      ))}
    </ul>
  </nav>
);
