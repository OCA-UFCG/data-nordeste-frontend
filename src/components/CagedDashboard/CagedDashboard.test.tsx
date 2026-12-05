import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CagedDashboard } from "@/components/CagedDashboard/CagedDashboard";
import { CAGED_CARD_TITLES } from "@/components/CagedDashboard/cagedTexts";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { CAGED_FALLBACK_PERIODOS } from "@/features/panels/caged/cagedFilters";
import {
  type CagedPanelData,
  emptyCagedPanel,
} from "@/features/panels/caged/cagedPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/caged",
  useRouter: () => ({ push: vi.fn(), replace }),
  useSearchParams: () => new URLSearchParams(),
}));

// Nordeste em julho e agosto de 2026 no gamma (03/12/2026).
const PANEL: CagedPanelData = {
  ...emptyCagedPanel(
    { ano: 2026, area: "nordeste", mes: 8, visao: "geral" },
    CAGED_FALLBACK_PERIODOS,
  ),
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  geral: {
    serie: [
      { mes: 7, admissoes: 330623, desligamentos: 311543, saldo: 19080 },
      { mes: 8, admissoes: 352116, desligamentos: 292760, saldo: 59356 },
    ],
    dezembroAnterior: -63345,
    estados: [{ sigla: "PE", nome: "Pernambuco", saldo: 13428 }],
    saldoArea: 59356,
  },
};

const renderPanel = (data = PANEL, failed = false) =>
  render(<CagedDashboard data={data} failed={failed} catalogHref="/catalog" />);

describe("CagedDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("abre na Visão Geral, com as três abas", () => {
    renderPanel();

    expect(screen.getByRole("tab", { name: "Visão Geral" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("tab", { name: "Setor" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Demografia" })).toBeInTheDocument();
    expect(
      screen.getAllByText(CAGED_CARD_TITLES.estadosAbsoluto).length,
    ).toBeGreaterThan(0);
  });

  it("troca de aba sem navegar e leva a aba para a URL", () => {
    const replaceState = vi.spyOn(window.history, "replaceState");

    renderPanel();
    fireEvent.click(screen.getByRole("tab", { name: "Setor" }));

    expect(
      screen.getByRole("heading", { name: CAGED_CARD_TITLES.setores }),
    ).toBeInTheDocument();
    expect(replaceState).toHaveBeenCalledWith(
      null,
      "",
      "/demo/caged?visao=setor",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("sem movimentação no mês, mostra o aviso com o atalho para o padrão", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, ano: 2025, mes: 3, mun: ["2611606"] },
      geral: { ...PANEL.geral, serie: [] },
    });

    expect(screen.getByText(/não há movimentação registrada/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", { name: "Ver Nordeste · agosto de 2026" }),
    );

    expect(replace).toHaveBeenCalledWith("/demo/caged", expect.anything());
  });

  it("com a consulta falhando, mostra Tentar de novo", () => {
    renderPanel(PANEL, true);

    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }).length,
    ).toBeGreaterThan(0);
  });
});
