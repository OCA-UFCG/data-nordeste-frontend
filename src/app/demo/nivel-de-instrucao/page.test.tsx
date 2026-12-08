import { isValidElement, type ReactElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import NivelInstrucaoDemoPage from "@/app/demo/nivel-de-instrucao/page";
import { NivelInstrucaoDashboard } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard";
import { NivelInstrucaoVisaoTabs } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoVisaoTabs";
import type { NivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";

// Banco do painel: sem linhas (os números são testados nas cargas), guarda o
// SQL de cada consulta, ou falha. `vi.hoisted`: o vi.mock sobe para o topo.
const dataDb = vi.hoisted(
  () =>
    new (class NivelInstrucaoDataDbFake {
      failure: Error | null = null;
      sqls: string[] = [];

      query = async (sql: string): Promise<object[]> => {
        if (this.failure) throw this.failure;
        this.sqls.push(sql);

        return [];
      };

      ran(fragment: string): boolean {
        return this.sqls.some((sql) => sql.includes(fragment));
      }
    })(),
);

vi.mock("@/lib/dataDb", () => ({ queryDataDb: dataDb.query }));

vi.mock("@/features/panels/nivelInstrucao/nivelInstrucaoContent", () => ({
  loadNivelInstrucaoPanelContent: async () => null,
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const findElement = (
  node: ReactNode,
  type: unknown,
): ReactElement | undefined => {
  if (Array.isArray(node)) {
    return node.map((child) => findElement(child, type)).find(Boolean);
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === type) return node;

  return findElement(node.props.children, type);
};

const renderPage = (params: Record<string, string>) =>
  NivelInstrucaoDemoPage({ searchParams: Promise.resolve(params) });

const dashboardProps = (page: ReactNode) =>
  findElement(page, NivelInstrucaoDashboard)?.props as
    | { tab: NivelInstrucaoTab; failed: boolean }
    | undefined;

const activeTab = (page: ReactNode) =>
  (findElement(page, NivelInstrucaoVisaoTabs)?.props as { active: string })
    .active;

describe("NivelInstrucaoDemoPage", () => {
  beforeEach(() => {
    dataDb.failure = null;
    dataDb.sqls = [];
  });

  it("opens the Geral tab by default and does not query the Superior tab", async () => {
    const page = await renderPage({});

    expect(activeTab(page)).toBe("geral");
    expect(dashboardProps(page)).toMatchObject({
      failed: false,
      tab: { visao: "geral", data: { filters: { ano: 2022 } } },
    });
    expect(dataDb.ran("vw_area_formacao_geral")).toBe(false);
  });

  it("loads only the Superior tab for ?visao=superior, with the filters", async () => {
    const page = await renderPage({ visao: "superior", ano: "2000" });

    expect(activeTab(page)).toBe("superior");
    expect(dashboardProps(page)).toMatchObject({
      failed: false,
      tab: { visao: "superior", data: { filters: { ano: 2000 } } },
    });
    expect(dataDb.ran("vw_area_formacao_geral")).toBe(true);
    expect(dataDb.ran("GROUP BY sexo")).toBe(false);
  });

  it("loads only the Médio tab for ?visao=medio", async () => {
    const page = await renderPage({ visao: "medio" });

    expect(activeTab(page)).toBe("medio");
    expect(dashboardProps(page)?.tab.visao).toBe("medio");
    expect(dataDb.ran("SUM(medio) AS adultos")).toBe(true);
    expect(dataDb.ran("vw_area_formacao_geral")).toBe(false);
  });

  it("falls back to Geral for an unknown tab (?visao=sup)", async () => {
    const page = await renderPage({ visao: "sup" });

    expect(activeTab(page)).toBe("geral");
    expect(dashboardProps(page)?.tab.visao).toBe("geral");
  });

  it("logs the failure and renders the tab's error state", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    dataDb.failure = new Error("tunnel down");
    const page = await renderPage({ visao: "superior", uf: "BA" });

    expect(dashboardProps(page)).toMatchObject({
      failed: true,
      tab: {
        visao: "superior",
        data: { filters: { uf: ["BA"] }, resumo: null },
      },
    });
    const logged = JSON.parse(String(error.mock.calls[0][0]));

    expect(logged).toMatchObject({
      event: "nivel_instrucao_demo_query_failed",
      visao: "superior",
      message: "tunnel down",
    });
  });
});
