import { isValidElement, type ReactElement, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import AridezDemoPage from "@/app/demo/aridez/page";
import { ProtoSaibaMais } from "@/components/ProtoPanel/ProtoSaibaMais";

// Banco sem linhas: a página monta com o painel vazio.
const dataDb = vi.hoisted(
  () =>
    new (class DataDbEmptyFake {
      query = async (): Promise<never[]> => [];
    })(),
);

vi.mock("@/lib/dataDb", () => ({ queryDataDb: dataDb.query }));

vi.mock("@/features/panels/aridez/aridezContent", () => ({
  loadAridezPanelContent: async () => null,
}));

vi.mock("@/templates/HubTemplate", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

const findElement = (
  node: ReactNode,
  type: unknown,
): ReactElement<Record<string, unknown>> | undefined => {
  if (Array.isArray(node)) {
    return node.map((child) => findElement(child, type)).find(Boolean);
  }
  if (!isValidElement<{ children?: ReactNode }>(node)) return undefined;
  if (node.type === type) return node as ReactElement<Record<string, unknown>>;

  return findElement(node.props.children, type);
};

describe("AridezDemoPage", () => {
  // Feedback dos painéis (10/12/2026): o texto inteiro à vista, sem "Ler mais".
  it("keeps Saiba mais always open, without Ler mais", async () => {
    const page = await AridezDemoPage({ searchParams: Promise.resolve({}) });

    expect(findElement(page, ProtoSaibaMais)?.props.alwaysOpen).toBe(true);
  });
});
