import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InovaCulturaDashboard } from "@/components/InovaCulturaDashboard/InovaCulturaDashboard";
import InovaCulturaDemoPage, { metadata } from "@/app/demo/inova-cultura/page";
import { INOVA_LINHAS_SQL } from "@/features/panels/inovaCultura/inovaCulturaRows";
import type { InovaLinha } from "@/features/panels/inovaCultura/inovaCulturaPanel";

// Banco do painel: `linhas` volta para a consulta de linhas (a de projetos vem
// vazia); `fail` faz a consulta lançar erro. `vi.hoisted`: o vi.mock sobe.
const dataDb = vi.hoisted(
  () =>
    new (class DataDbFake {
      fail = false;
      linhas: InovaLinha[] = [];
      query = async (sql: string): Promise<unknown[]> => {
        if (this.fail) throw new Error("tunnel down");

        return sql === INOVA_LINHAS_SQL ? this.linhas : [];
      };
    })(),
);

vi.mock("@/lib/dataDb", () => ({ queryDataDb: dataDb.query }));

vi.mock("@/features/panels/panelContent", () => ({
  loadDemoPanelContent: async () => null,
}));

vi.mock("@/features/panels/inovaCultura/inovaUfMapSource", () => ({
  loadInovaUfMap: async () => null,
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const FIXTURE_LINHAS: InovaLinha[] = [
  {
    uf: "BA",
    estado: "Bahia",
    categoria: "Audiovisual",
    inscritos: 10,
    habilitados: 8,
    selecionados: 3,
  },
  {
    uf: "PE",
    estado: "Pernambuco",
    categoria: "Música",
    inscritos: 6,
    habilitados: 4,
    selecionados: 2,
  },
];

const findElement = (
  node: ReactNode,
  type: unknown,
):
  | ReactElement<{ data: unknown; filters: unknown; failed?: boolean }>
  | undefined => {
  if (Array.isArray(node)) {
    return node.map((child) => findElement(child, type)).find(Boolean);
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === type) {
    return node as ReactElement<{
      data: unknown;
      filters: unknown;
      failed?: boolean;
    }>;
  }

  return findElement(node.props.children, type);
};

const renderPage = async (query: Record<string, string> = {}) =>
  findElement(
    await InovaCulturaDemoPage({ searchParams: Promise.resolve(query) }),
    InovaCulturaDashboard,
  );

describe("InovaCulturaDemoPage", () => {
  afterEach(() => {
    dataDb.fail = false;
    dataDb.linhas = [];
  });

  it("renders the dashboard in the estados view by default", async () => {
    const dashboard = await renderPage();

    expect(dashboard?.props.filters).toEqual({
      visao: "estados",
      uf: null,
      categoria: null,
    });
    expect(dashboard?.props.failed).toBe(false);
  });

  it("reads the categoria tab and category from the URL", async () => {
    dataDb.linhas = FIXTURE_LINHAS;

    const dashboard = await renderPage({
      visao: "categoria",
      cat: "Audiovisual",
    });

    expect(dashboard?.props.filters).toEqual({
      visao: "categoria",
      uf: null,
      categoria: "Audiovisual",
    });
  });

  it("renders with failed set and logs the event when the query throws", async () => {
    dataDb.fail = true;
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const dashboard = await renderPage();

    expect(dashboard?.props.failed).toBe(true);
    expect(consoleError).toHaveBeenCalledWith(
      expect.stringContaining('"event":"inova_cultura_demo_query_failed"'),
    );
  });

  it("is kept out of search engines", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
