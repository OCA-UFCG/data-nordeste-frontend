import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CisternasDashboard } from "@/components/CisternasDashboard/CisternasDashboard";
import CisternasDemoPage, { metadata } from "@/app/demo/cisternas/page";

// Banco do painel: sem linhas por padrão; `fail` faz a consulta lançar erro.
// `vi.hoisted`: o vi.mock sobe para o topo do arquivo.
const dataDb = vi.hoisted(
  () =>
    new (class DataDbFake {
      fail = false;
      query = async (): Promise<never[]> => {
        if (this.fail) throw new Error("tunnel down");

        return [];
      };
    })(),
);

vi.mock("@/lib/dataDb", () => ({ queryDataDb: dataDb.query }));

vi.mock("@/features/panels/cisternas/cisternasContent", () => ({
  loadCisternasPanelContent: async () => null,
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const findElement = (
  node: ReactNode,
  type: unknown,
): ReactElement<{ data: unknown; failed?: boolean }> | undefined => {
  if (Array.isArray(node)) {
    return node.map((child) => findElement(child, type)).find(Boolean);
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === type) {
    return node as ReactElement<{ data: unknown; failed?: boolean }>;
  }

  return findElement(node.props.children, type);
};

describe("CisternasDemoPage", () => {
  afterEach(() => {
    dataDb.fail = false;
  });

  it("renders the dashboard with Nordeste and the latest year by default", async () => {
    const page = await CisternasDemoPage({
      searchParams: Promise.resolve({}),
    });
    const dashboard = findElement(page, CisternasDashboard);

    expect(dashboard?.props.data).toMatchObject({
      filters: { ano: 2025, area: "nordeste" },
    });
    expect(dashboard?.props.failed).toBe(false);
  });

  it("falls back to 2025 when an old link requests 2026", async () => {
    const page = await CisternasDemoPage({
      searchParams: Promise.resolve({ ano: "2026" }),
    });

    expect(findElement(page, CisternasDashboard)?.props.data).toMatchObject({
      filters: { ano: 2025 },
    });
  });

  it("renders with failed set and logs the event when the query throws", async () => {
    dataDb.fail = true;
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const page = await CisternasDemoPage({
      searchParams: Promise.resolve({}),
    });

    expect(findElement(page, CisternasDashboard)?.props.failed).toBe(true);
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('"event":"cisternas_demo_query_failed"'),
    );
  });

  it("is kept out of search engines", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
