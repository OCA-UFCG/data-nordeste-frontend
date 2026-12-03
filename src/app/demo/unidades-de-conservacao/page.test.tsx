import { isValidElement, type ReactElement, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ConservacaoDemoPage from "@/app/demo/unidades-de-conservacao/page";
import { ConservacaoDashboard } from "@/components/ConservacaoDashboard/ConservacaoDashboard";
import { ConservacaoUnidadeDashboard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeDashboard";
import type { ConservacaoUnidadePanelData } from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Banco da aba por unidade: uma UC só, a APA Aldeia-Beberibe, ou a falha da
// consulta. `vi.hoisted`: o vi.mock sobe para o topo do arquivo.
const dataDb = vi.hoisted(
  () =>
    new (class ConservacaoDataDbFake {
      failure: Error | null = null;

      // A mesma linha serve às duas consultas (opções e UC): a página só
      // precisa achar a UC pedida; os campos dela são testados na carga.
      query = async (): Promise<object[]> => {
        if (this.failure) throw this.failure;

        return [
          {
            cd_cnuc: "261928",
            nm_uc: "Área de Proteção Ambiental Aldeia-Beberibe",
          },
        ];
      };
    })(),
);

vi.mock("@/lib/dataDb", () => ({ queryDataDb: dataDb.query }));

// Sem GEODATA_DIR no teste: a UC fica sem contorno.
vi.mock("@/lib/geodataReader", () => ({
  readGeodataJson: async () => null,
}));

vi.mock("@/features/panels/conservacao/conservacaoContent", () => ({
  loadConservacaoPanelContent: async () => null,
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
  ConservacaoDemoPage({ searchParams: Promise.resolve(params) });

const dashboardProps = (page: ReactNode) =>
  findElement(page, ConservacaoUnidadeDashboard)?.props as
    | { data: ConservacaoUnidadePanelData; failed: boolean }
    | undefined;

describe("ConservacaoDemoPage", () => {
  beforeEach(() => {
    dataDb.failure = null;
  });

  it("renders the by-unit tab for ?visao=unidade", async () => {
    const page = await renderPage({ visao: "unidade", uc: "261928" });

    expect(dashboardProps(page)?.data.filters.uc).toBe("261928");
    expect(dashboardProps(page)?.failed).toBe(false);
  });

  it("renders the overview without ?visao and keeps the unit tab closed", async () => {
    const page = await renderPage({ uc: "261928" });
    const overview = findElement(page, ConservacaoDashboard);

    expect(findElement(page, ConservacaoUnidadeDashboard)).toBeUndefined();
    expect(overview?.props).toMatchObject({
      failed: false,
      data: { filters: { area: "nordeste" } },
    });
  });

  it("shows the overview error state when the database fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    dataDb.failure = new Error("tunnel down");
    const page = await renderPage({ ano: "1946" });

    expect(findElement(page, ConservacaoDashboard)?.props).toMatchObject({
      failed: true,
      data: { filters: { anos: [1946] }, resumo: null },
    });
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("conservacao_demo_query_failed"),
    );
  });

  it("shows the error state when the database fails", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    dataDb.failure = new Error("tunnel down");
    const page = await renderPage({ visao: "unidade", uc: "261928" });

    expect(dashboardProps(page)).toMatchObject({
      failed: true,
      data: { filters: { uc: "261928" }, unidade: null },
    });
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("conservacao_unidade_query_failed"),
    );
  });
});
