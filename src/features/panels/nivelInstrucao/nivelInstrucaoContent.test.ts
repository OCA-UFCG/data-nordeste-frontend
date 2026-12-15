import { afterEach, describe, expect, it, vi } from "vitest";
import type { ReportData } from "@/utils/interfaces";
import { DATA_PANEL_QUERY } from "@/utils/queries";

const contentful = vi.hoisted(() => ({
  requests: [] as { query: string; variables: object }[],
  items: [] as ReportData[],
  failure: null as Error | null,
}));

vi.mock("next/cache", () => ({
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
}));

vi.mock("@/utils/contentful", () => ({
  getContent: async (query: string, variables: object) => {
    contentful.requests.push({ query, variables });
    if (contentful.failure) throw contentful.failure;

    return { panelsCollection: { items: contentful.items } };
  },
}));

vi.mock("@/features/search/contentful", () => ({
  getSearchIndex: async () => ({ items: [] }),
}));

// A entrada da página do Power BI (`/data-panel/niveldeinstrucao`), como no
// gamma em 14/12/2026, reduzida.
const NIVEL_ENTRY: ReportData = {
  title: "niveldeinstrucao",
  date: "2025-05-14T00:00:00.000-03:00",
  source: "https://app.powerbi.com/view?r=nivel",
  macroTheme: "Educação",
};

afterEach(() => {
  contentful.requests.length = 0;
  contentful.items = [];
  contentful.failure = null;
});

describe("loadNivelInstrucaoPanelContent", () => {
  // IMPORTANT: a chave antiga ("nivel_instrucao") não existe no Contentful; a
  // capa caía no texto padrão (feedback do nível de instrução, 12/2026,
  // Ajustes gerais 1).
  it("reads the panels entry titled niveldeinstrucao", async () => {
    const { loadNivelInstrucaoPanelContent } = await import(
      "./nivelInstrucaoContent"
    );

    contentful.items = [NIVEL_ENTRY];

    await expect(loadNivelInstrucaoPanelContent()).resolves.toEqual({
      panel: NIVEL_ENTRY,
      relatedItems: [],
    });
    expect(contentful.requests).toEqual([
      { query: DATA_PANEL_QUERY, variables: { id: "niveldeinstrucao" } },
    ]);
  });

  it("returns null when Contentful fails, so the panel still renders", async () => {
    const { loadNivelInstrucaoPanelContent } = await import(
      "./nivelInstrucaoContent"
    );

    vi.spyOn(console, "error").mockImplementation(() => {});
    contentful.failure = new Error("Contentful request failed");

    await expect(loadNivelInstrucaoPanelContent()).resolves.toBeNull();
  });
});
