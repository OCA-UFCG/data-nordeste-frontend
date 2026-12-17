import { ChartNoAxesColumn } from "lucide-react";
import type { TutorialVideo } from "@/features/tutorials/videos";

// Decorative squares in the Data Nordeste logo palette, as in the Figma cards.
const ThumbnailSquares = () => (
  <>
    <span className="absolute top-2 right-8 size-1 bg-yellow-600" />
    <span className="absolute top-1/2 right-3 size-1 bg-yellow-400" />
    <span className="absolute bottom-3 right-12 size-1 bg-pink-500" />
  </>
);

const PlayingOverlay = () => (
  <span className="absolute inset-0 flex items-center justify-center bg-black/50">
    <ChartNoAxesColumn className="size-6 text-white" strokeWidth={3} />
  </span>
);

export const TutorialThumbnail = ({
  video,
  isPlaying,
}: {
  video: TutorialVideo;
  isPlaying: boolean;
}) => (
  <span
    aria-hidden
    className="relative flex h-[72px] w-32 shrink-0 flex-col justify-end overflow-hidden rounded-md bg-gradient-to-br from-green-800 to-green-1000 p-2 text-[11px] leading-tight font-bold text-white"
  >
    <ThumbnailSquares />
    <span>{video.thumbnailLead}</span>
    <span className="uppercase text-yellow-400">
      {video.thumbnailHighlight}
    </span>
    {video.duration && (
      <span className="absolute right-1.5 bottom-1.5 rounded-sm bg-black/80 px-1 text-[11px] font-semibold">
        {video.duration}
      </span>
    )}
    {isPlaying && <PlayingOverlay />}
  </span>
);
