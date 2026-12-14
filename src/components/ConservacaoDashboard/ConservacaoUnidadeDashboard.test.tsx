import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { ConservacaoUnidadeDashboard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeDashboard";
import {
  UC_OPCOES,
  ucTestPanel,
} from "@/components/ConservacaoDashboard/conservacaoUnidadeTestFixtures";
import { emptyConservacaoUnidadePanel } from "@/features/panels/conservacao/conservacaoUnidadePanel";
import type {
  UcFilters,
  ConservacaoUnidadePanelData,
} from "@/features/panels/conservacao/conservacaoUnidadePanel";

// Navegação da aba controlada pelo teste: guarda as UCs pedidas e deixa o
// teste decidir quando a resposta do servidor está pendente.
class UcNavigationFake {
  isPending = false;

  readonly requested: UcFilters[] = [];

  applyFilters = (filters: UcFilters) => {
    this.requested.push(filters);
  };
}

const navigation = vi.hoisted(() => ({
  current: null as unknown as UcNavigationFake,
}));

vi.mock("@/components/Panel/filters/useTerritorialNavigation", () => ({
  usePanelNavigation: () => ({
    isPending: navigation.current.isPending,
    pathname: "/demo/unidades-de-conservacao",
    applyFilters: navigation.current.applyFilters,
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/unidades-de-conservacao",
  useSearchParams: () => new URLSearchParams("visao=unidade"),
}));

const dashboard = (data: ConservacaoUnidadePanelData, failed = false) => (
  <ConservacaoUnidadeDashboard
    data={data}
    failed={failed}
    catalogHref="/catalog"
  />
);

const cardBody = (title: string) =>
  screen
    .getByRole("heading", { name: title })
    .closest("article")
    ?.querySelector("[aria-busy]");

describe("ConservacaoUnidadeDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(594);
    navigation.current = new UcNavigationFake();
  });
  afterEach(() => vi.useRealTimers());

  it("renders the Aldeia-Beberibe unit", () => {
    render(dashboard(ucTestPanel()));

    expect(
      screen.getByRole("button", { name: /^Unidade de Conservação / }),
    ).toHaveTextContent("Área de Proteção Ambiental Aldeia-Beberibe");
    expect(screen.getByText("31,7 mil")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("58.818")).toBeInTheDocument();
  });

  // O conteúdo é o painel da aba (`aria-controls` da barra de abas); a barra
  // de filtros fica fora dele, como no IDH.
  it("shows the data source line in the footer", () => {
    render(dashboard(ucTestPanel()));

    expect(
      screen.getByText(
        "Fonte dos dados: Cadastro Nacional de Unidades de Conservação - CNUC (dezembro de 2026).",
      ),
    ).toBeInTheDocument();
  });

  it("puts the cards inside the tab panel of the by-unit tab", () => {
    render(dashboard(ucTestPanel()));
    const panel = screen.getByRole("tabpanel");

    expect(panel).toHaveAttribute(
      "aria-labelledby",
      "conservacao-visao-unidade",
    );
    expect(within(panel).getByRole("table")).toBeInTheDocument();
    expect(
      within(panel).queryByRole("button", { name: /Limpar filtros/ }),
    ).toBeNull();
  });

  it("dims every card while another unit loads", () => {
    vi.useFakeTimers();
    const { rerender } = render(dashboard(ucTestPanel()));

    fireEvent.click(
      screen.getByRole("button", { name: /^Unidade de Conservação / }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Arie Mangue de Santa Teresa" }),
    );
    act(() => vi.advanceTimersByTime(500));
    navigation.current.isPending = true;
    rerender(dashboard(ucTestPanel()));

    expect(navigation.current.requested).toEqual([{ uc: "5" }]);
    for (const title of [
      "Delimitação territorial da Unidade de Conservação",
      "Instrumentos de Gestão",
      "População residente na Unidade de Conservação",
    ]) {
      expect(cardBody(title)).toHaveAttribute("aria-busy", "true");
    }
  });

  it("shows the error state on every card", () => {
    render(dashboard(ucTestPanel(), true));

    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }).length,
    ).toBeGreaterThanOrEqual(3);
  });

  // O cache do banco (24 h) pode listar um código que a carga nova não tem.
  it("does not show zeros as data when the unit row is missing", () => {
    render(
      dashboard({
        filters: { uc: "261928" },
        opcoes: UC_OPCOES,
        unidade: null,
        contorno: null,
      }),
    );

    expect(
      screen.getByText("Nenhuma Unidade de Conservação encontrada."),
    ).toBeInTheDocument();
    expect(screen.queryByText("0,0")).toBeNull();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it.each([
    ["loading", { loading: true }],
    ["failed", { failed: true }],
  ] as const)("leaves no orphan captions while %s", (_, status) => {
    render(
      <ConservacaoUnidadeDashboard
        data={emptyConservacaoUnidadePanel(null)}
        catalogHref="/catalog"
        {...status}
      />,
    );

    expect(document.body.textContent).not.toMatch(/ · (CNUC|Censo)/);
    expect(
      screen.getByRole("button", { name: /Filtros selecionados/ }),
    ).toHaveTextContent("Unidades de ConservaçãoUnidade de Conservação");
  });

  it("shows a notice when there is no unit at all", () => {
    render(
      dashboard({
        filters: { uc: "" },
        opcoes: [],
        unidade: null,
        contorno: null,
      }),
    );

    expect(
      screen.getByText("Nenhuma Unidade de Conservação encontrada."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
  });
});
