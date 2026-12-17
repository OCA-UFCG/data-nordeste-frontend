import { ArrowRight, Clock, Play } from "lucide-react";
import { LinkButton } from "@/components/LinkButton/LinkButton";
import {
  buildDriveEmbedUrl,
  buildTutorialVideoHref,
  type TutorialVideo,
} from "@/features/tutorials/videos";

const PLAYER_FRAME_CLASS =
  "aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-green-800 to-green-1000";

// Shown while the Drive file is not linked yet, so the layout already matches
// the Figma and only the file id needs to be filled in.
const PlayerPlaceholder = () => (
  <div
    className={`${PLAYER_FRAME_CLASS} relative flex items-center justify-center`}
  >
    <span className="absolute top-[14%] right-[34%] size-2.5 bg-yellow-600" />
    <span className="absolute top-[14%] right-[11%] size-1.5 bg-yellow-400" />
    <span className="absolute top-[22%] right-[15%] size-2 bg-blue-600" />
    <span className="absolute bottom-[34%] right-[26%] size-2.5 bg-pink-500" />
    <span className="absolute bottom-[21%] right-[7%] size-2 bg-yellow-400" />
    <span className="absolute bottom-[13%] left-[47%] size-2 bg-blue-400" />
    <span className="flex flex-col items-center gap-3 text-white">
      <span className="flex size-[72px] items-center justify-center rounded-full bg-white">
        <Play className="ml-1 size-6 fill-grey-1100 text-grey-1100" />
      </span>
      <span className="text-sm">Vídeo em breve</span>
    </span>
  </div>
);

const PlayerFrame = ({ video }: { video: TutorialVideo }) => {
  const embedUrl = buildDriveEmbedUrl(video.driveFileId);
  if (!embedUrl) return <PlayerPlaceholder />;

  return (
    <iframe
      src={embedUrl}
      title={video.title}
      allow="autoplay; fullscreen"
      allowFullScreen
      className={PLAYER_FRAME_CLASS}
    />
  );
};

const PlayerDetails = ({
  video,
  position,
  total,
}: {
  video: TutorialVideo;
  position: number;
  total: number;
}) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
      <h2 className="text-2xl font-semibold text-grey-1100">{video.title}</h2>
      <p className="flex shrink-0 items-center gap-4 text-sm text-grey-800">
        {video.duration && (
          <span className="flex items-center gap-1">
            <Clock className="size-4" aria-hidden />
            {video.duration} min
          </span>
        )}
        <span>
          Vídeo {position} de {total}
        </span>
      </p>
    </div>
    <p className="text-base leading-7 text-grey-800">{video.description}</p>
  </div>
);

export const TutorialPlayer = ({
  video,
  nextVideo,
  position,
  total,
}: {
  video: TutorialVideo;
  nextVideo: TutorialVideo | null;
  position: number;
  total: number;
}) => (
  <section aria-label="Vídeo selecionado" className="flex flex-col gap-6">
    <PlayerFrame video={video} />
    <PlayerDetails video={video} position={position} total={total} />
    <div className="flex flex-col gap-3 md:flex-row">
      <LinkButton href={video.action.href}>{video.action.label}</LinkButton>
      {nextVideo && (
        <LinkButton
          href={buildTutorialVideoHref(nextVideo.slug)}
          variant="secondary"
          className="md:w-auto"
        >
          Próximo vídeo
          <ArrowRight aria-hidden />
        </LinkButton>
      )}
    </div>
  </section>
);
