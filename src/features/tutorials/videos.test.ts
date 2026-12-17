import { describe, expect, it } from "vitest";
import {
  TUTORIAL_VIDEOS,
  buildDriveEmbedUrl,
  buildTutorialVideoHref,
  findTutorialVideoIndex,
  getNextTutorialVideo,
} from "@/features/tutorials/videos";

describe("buildDriveEmbedUrl", () => {
  it("builds the Drive preview URL for a valid file id", () => {
    expect(buildDriveEmbedUrl("1Wo_hCWnBB6Xo7zwm9p7-xV936ly78WRA")).toBe(
      "https://drive.google.com/file/d/1Wo_hCWnBB6Xo7zwm9p7-xV936ly78WRA/preview",
    );
  });

  it("returns null when the video is not uploaded yet", () => {
    expect(buildDriveEmbedUrl(null)).toBeNull();
  });

  it("rejects values that are not a Drive file id", () => {
    expect(buildDriveEmbedUrl("https://evil.example/x")).toBeNull();
    expect(buildDriveEmbedUrl("short")).toBeNull();
  });
});

describe("findTutorialVideoIndex", () => {
  it("finds the video named in the URL", () => {
    expect(findTutorialVideoIndex(TUTORIAL_VIDEOS, "gerar-relatorio")).toBe(2);
  });

  it("falls back to the first video for a missing or unknown slug", () => {
    expect(findTutorialVideoIndex(TUTORIAL_VIDEOS, undefined)).toBe(0);
    expect(findTutorialVideoIndex(TUTORIAL_VIDEOS, "nao-existe")).toBe(0);
  });
});

describe("getNextTutorialVideo", () => {
  it("returns the following video", () => {
    expect(getNextTutorialVideo(TUTORIAL_VIDEOS, 0)?.slug).toBe(
      "dados-por-municipio",
    );
  });

  it("returns null after the last video", () => {
    expect(
      getNextTutorialVideo(TUTORIAL_VIDEOS, TUTORIAL_VIDEOS.length - 1),
    ).toBeNull();
  });
});

describe("TUTORIAL_VIDEOS", () => {
  it("has unique slugs so every video gets its own link", () => {
    const slugs = TUTORIAL_VIDEOS.map((video) => video.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("buildTutorialVideoHref", () => {
  it("points at the tutorials page with the video slug", () => {
    expect(buildTutorialVideoHref("gerar-relatorio")).toBe(
      "/tutoriais?video=gerar-relatorio",
    );
  });
});
