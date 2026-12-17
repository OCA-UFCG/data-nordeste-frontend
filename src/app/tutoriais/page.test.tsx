import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TutorialsPage from "@/app/tutoriais/page";
import { getContent } from "@/utils/contentful";
import type { IPageHeader } from "@/utils/interfaces";

vi.mock("@/utils/contentful", () => ({
  getContent: vi.fn(),
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}));

const givenContentfulHeaders = (items: IPageHeader[]) =>
  vi.mocked(getContent).mockResolvedValue({
    pageHeadersCollection: { items },
  });

const renderTutorialsPage = async (video?: string) =>
  render(await TutorialsPage({ searchParams: Promise.resolve({ video }) }));

describe("TutorialsPage", () => {
  beforeEach(() => givenContentfulHeaders([]));

  it("uses the Contentful page header when the entry exists", async () => {
    givenContentfulHeaders([{ title: "Tutoriais do Contentful" }]);
    await renderTutorialsPage();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Tutoriais do Contentful",
      }),
    ).toBeInTheDocument();
  });

  it("falls back to a fixed header while the Contentful entry is missing", async () => {
    await renderTutorialsPage();

    expect(
      screen.getByRole("heading", { level: 1, name: "Vídeos tutoriais" }),
    ).toBeInTheDocument();
  });

  it("shows the first video when no video is chosen", async () => {
    await renderTutorialsPage();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Conheça o Data Nordeste",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("Vídeo 1 de 5")).toBeInTheDocument();
  });

  it("shows the video named in the URL and marks it in the list", async () => {
    await renderTutorialsPage("gerar-relatorio");

    expect(screen.getByText("Vídeo 3 de 5")).toBeInTheDocument();
    expect(screen.getByRole("link", { current: true })).toHaveAttribute(
      "href",
      "/tutoriais?video=gerar-relatorio",
    );
  });

  it("links to the next video", async () => {
    await renderTutorialsPage("dados-por-municipio");

    expect(screen.getByRole("link", { name: /Próximo vídeo/ })).toHaveAttribute(
      "href",
      "/tutoriais?video=gerar-relatorio",
    );
  });

  it("has no next-video button on the last video", async () => {
    await renderTutorialsPage("narrativas-e-boletins");

    expect(
      screen.queryByRole("link", { name: /Próximo vídeo/ }),
    ).not.toBeInTheDocument();
  });
});
