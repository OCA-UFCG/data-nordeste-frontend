import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { InovaCulturaDashboard } from "@/components/InovaCulturaDashboard/InovaCulturaDashboard";
import { INOVA_CULTURA_INFO_MAPA } from "@/components/InovaCulturaDashboard/inovaCulturaTexts";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { formatReais } from "@/features/panels/format";
import {
  DEFAULT_INOVA_FILTERS,
  type InovaFilters,
} from "@/features/panels/inovaCultura/inovaCulturaFilters";
import type { InovaCulturaPanelData } from "@/features/panels/inovaCultura/inovaCulturaPanel";

const refresh = vi.hoisted(() => vi.fn());
const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/inova-cultura",
  useRouter: () => ({ refresh, replace, push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// Dois estados e duas categorias; os projetos somam R$ 150.000 de valor total.
const DATA: InovaCulturaPanelData = {
  linhas: [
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
  ],
  projetos: [
    {
      titulo: "Projeto Baiano",
      categoria: "Audiovisual",
      uf: "BA",
      municipio: "Salvador",
      subvencao: 90000,
      contrapartida: 10000,
      valorTotal: 100000,
    },
    {
      titulo: "Projeto Pernambucano",
      categoria: "Música",
      uf: "PE",
      municipio: "Recife",
      subvencao: 45000,
      contrapartida: 5000,
      valorTotal: 50000,
    },
  ],
};

const renderDashboard = (
  filters: InovaFilters = DEFAULT_INOVA_FILTERS,
  extra: { failed?: boolean; loading?: boolean } = {},
) =>
  render(
    <InovaCulturaDashboard
      data={DATA}
      filters={filters}
      catalogHref="/catalog"
      {...extra}
    />,
  );

describe("InovaCulturaDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    replace.mockReset();
    refresh.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the total value of the selected projects in the big numbers", () => {
    renderDashboard();

    expect(screen.getAllByText("Valor total").length).toBeGreaterThan(0);
    expect(screen.getAllByText(formatReais(150000)).length).toBeGreaterThan(0);
  });

  it("switches the field label and the funnel button when the categoria tab opens", () => {
    renderDashboard();

    fireEvent.click(
      screen.getByRole("tab", { name: "Projetos por categoria" }),
    );

    expect(screen.getAllByText("Categoria").length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: "Detalhar cada estado" }).length,
    ).toBeGreaterThan(0);
  });

  it.each(["estados", "categoria"] as const)(
    "mostra a fonte dos dados na aba %s",
    (visao) => {
      renderDashboard({ ...DEFAULT_INOVA_FILTERS, visao });

      expect(
        screen.getByText(
          "Fonte dos dados: SUDENE/MinC, com base no edital de chamamento público SUDENE nº 07/2025 – Inova Cultura, nov. 2025.",
        ),
      ).toBeInTheDocument();
    },
  );

  it("opens the category detail dialog listing a category name", () => {
    renderDashboard();

    fireEvent.click(
      screen.getAllByRole("button", { name: "Detalhar cada categoria" })[0],
    );

    const dialog = screen.getByRole("dialog");

    expect(within(dialog).getByText("Audiovisual")).toBeInTheDocument();
  });

  it("shows the error notices with a retry action when the query failed", () => {
    renderDashboard(DEFAULT_INOVA_FILTERS, { failed: true });

    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }).length,
    ).toBeGreaterThan(0);
  });

  // Revisão, item 1: as duas abas mostram o mesmo par de mapas, os
  // inscritos em faixas de cor e os selecionados em círculos.
  it("na aba categoria, inscritos seguem em cor e selecionados em círculos", () => {
    renderDashboard();

    fireEvent.click(
      screen.getByRole("tab", { name: "Projetos por categoria" }),
    );
    const infoButtons = screen.getAllByRole("button", {
      name: "Sobre este gráfico",
    });
    infoButtons.forEach((button) => fireEvent.mouseEnter(button));

    expect(
      screen.getAllByText(INOVA_CULTURA_INFO_MAPA.inscritos).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(INOVA_CULTURA_INFO_MAPA.selecionados.categoria)
        .length,
    ).toBeGreaterThan(0);
  });

  it("na aba estados, o ⓘ dos selecionados não fala em categoria", () => {
    renderDashboard();
    screen
      .getAllByRole("button", { name: "Sobre este gráfico" })
      .forEach((button) => fireEvent.mouseEnter(button));

    expect(
      screen.getAllByText(INOVA_CULTURA_INFO_MAPA.selecionados.estados).length,
    ).toBeGreaterThan(0);
    expect(
      screen.queryByText(INOVA_CULTURA_INFO_MAPA.selecionados.categoria),
    ).not.toBeInTheDocument();
  });
});
