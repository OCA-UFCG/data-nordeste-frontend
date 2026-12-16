import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import type { MacroThemeTabs } from "@/components/MacroThemeTabs/MacroThemeTabs";
import { getContent } from "@/utils/contentful";
import { MacroThemePage } from "@/components/MacroThemePage/MacroThemePage";

vi.mock("@/utils/contentful", () => ({
  getContent: vi.fn(),
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: React.ReactNode }) => (
    <main>{children}</main>
  ),
}));

vi.mock("@/components/MacroThemeBanner/MacroThemeBanner", () => ({
  MacroThemeBanner: () => null,
}));

vi.mock("@/components/MacroThemeTabs/MacroThemeTabs", () => ({
  MacroThemeTabs: ({
    showAnalysesTab,
    dashboards,
    datastories,
    urls,
  }: ComponentProps<typeof MacroThemeTabs>) => (
    <section>
      <p>showAnalysesTab: {String(showAnalysesTab)}</p>
      <p>painéis: {dashboards.map((post) => post.link).join(" ")}</p>
      <p>narrativas: {datastories.map((post) => post.link).join(" ")}</p>
      <p>ver todos: {urls.dashboardsHref}</p>
    </section>
  ),
}));

const macroThemePageContent = (themeId: string) => ({
  themeCollection: {
    items: [
      { id: themeId, name: themeId, sys: { id: "4zH3uAR5aJqcwRPxVqBg9a" } },
    ],
  },
  postCollection: {
    items: [
      { type: "data-panel", link: "/data-panel/pix" },
      { type: "data-panel", link: "/data-panel/pib" },
      { type: "data-story", link: "https://example.com/historia" },
    ],
  },
  previewCardsCollection: { items: [] },
  sectionHeadCollection: { items: [] },
  pageHeadersCollection: { items: [] },
});

const renderMacroThemePage = async (slug: string, experimental = false) => {
  vi.mocked(getContent).mockResolvedValue(macroThemePageContent(slug));
  render(await MacroThemePage({ slug, experimental }));
};

describe("MacroThemePage", () => {
  // Regression: the page passed the random Contentful `sys.id` to
  // hasAnalysesTab, so Cultura kept showing the Análises tab.
  it("hides the Análises tab on Cultura by the theme's editorial id", async () => {
    await renderMacroThemePage("cultura");

    expect(screen.getByText("showAnalysesTab: false")).toBeInTheDocument();
  });

  it("keeps the Análises tab on other macrothemes", async () => {
    await renderMacroThemePage("saude");

    expect(screen.getByText("showAnalysesTab: true")).toBeInTheDocument();
  });

  it("keeps every Power BI panel on the regular page", async () => {
    await renderMacroThemePage("economia-e-renda");

    expect(
      screen.getByText("painéis: /data-panel/pix /data-panel/pib"),
    ).toBeInTheDocument();
  });

  it("swaps only the panels on the experimental page", async () => {
    await renderMacroThemePage("economia-e-renda", true);

    expect(screen.getByText("painéis: /demo/pib")).toBeInTheDocument();
    expect(
      screen.getByText(
        "ver todos: /demo?category=4zH3uAR5aJqcwRPxVqBg9a&page=1",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("narrativas: https://example.com/historia"),
    ).toBeInTheDocument();
  });
});
