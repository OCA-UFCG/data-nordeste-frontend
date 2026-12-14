import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ConservacaoDashboard } from "@/components/ConservacaoDashboard/ConservacaoDashboard";
import { CONSERVACAO_CARD_TITLES } from "@/components/ConservacaoDashboard/conservacaoTexts";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import type { ConservacaoPanelData } from "@/features/panels/conservacao/conservacaoPanel";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/unidades-de-conservacao",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const LONG_NAME =
  "Área de Proteção Ambiental de Upaon-Açu / Miritiba / Alto Preguiças";

// Nordeste, todos os anos, no gamma (02/12/2026), reduzido.
const PANEL: ConservacaoPanelData = {
  filters: { ano: 0, area: "nordeste" },
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  municipios: [{ cdMun: "2611606", nome: "Recife (PE)" }],
  anos: [2025, 1961, 1947, 1946],
  resumo: { total: 738, areaHa: 25058850.15 },
  acumulado: [
    { ano: 1946, areaHa: 38919.01 },
    { ano: 1947, areaHa: 70000 },
    { ano: 1961, areaHa: 390000 },
    { ano: 2025, areaHa: 25058850.15 },
  ],
  maiores: [
    {
      label: "Área de Proteção Ambiental das Reentrâncias Maranhenses",
      areaHa: 2633545.61,
    },
    { label: LONG_NAME, areaHa: 1560000 },
  ],
  plano: { sim: 140, nao: 473, semInfo: 125 },
  integral: [{ label: "Parque", areaHa: 3782170.88 }],
  sustentavel: [{ label: "Área de Proteção Ambiental", areaHa: 18265765.63 }],
  manejo: { integral: 168, sustentavel: 570 },
  nomes: [],
};

const renderPanel = (data: ConservacaoPanelData = PANEL, failed = false) =>
  render(
    <ConservacaoDashboard data={data} failed={failed} catalogHref="/catalog" />,
  );

describe("ConservacaoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renderiza os cards do Figma", () => {
    renderPanel();

    Object.values(CONSERVACAO_CARD_TITLES).forEach(({ title }) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it("mostra 738 e 25.058.850 nos números de destaque", () => {
    renderPanel();

    expect(screen.getAllByText("738").length).toBeGreaterThan(0);
    expect(screen.getAllByText("25.058.850").length).toBeGreaterThan(0);
  });

  it("subtítulo diz todos os anos e, com anos marcados, quais são", () => {
    const { unmount } = renderPanel();

    expect(
      screen.getAllByText("Nordeste · todos os anos").length,
    ).toBeGreaterThan(0);
    unmount();
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, anos: [2025, 1947] },
    });

    expect(
      screen.getAllByText("Nordeste · 1947 e 2025").length,
    ).toBeGreaterThan(0);
  });

  it("o acumulado mostra o período da série", () => {
    renderPanel();

    expect(
      screen.getByText("Nordeste · em hectares, 1946 a 2025"),
    ).toBeInTheDocument();
  });

  it("erro mostra Tentar de novo", () => {
    renderPanel(PANEL, true);

    expect(screen.getAllByText("Tentar de novo").length).toBeGreaterThan(0);
  });

  it("sem UC mostra o aviso com atalho para o padrão", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(
      screen.getByText(/não há Unidades de Conservação para/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ver Nordeste · todos os anos" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(CONSERVACAO_CARD_TITLES.plano.title)).toBeNull();
  });

  it("Veja análise abre com o texto do recorte", () => {
    renderPanel();

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByText(/no recorte selecionado \(Nordeste\): 738\./),
    ).toBeInTheDocument();
  });

  it("o ⓘ do acumulado mostra o texto do Doc de revisão", () => {
    renderPanel();
    const card = screen
      .getByText(CONSERVACAO_CARD_TITLES.acumulado.title)
      .closest("article") as HTMLElement;

    fireEvent.click(
      within(card).getByRole("button", { name: /Sobre|Informações|ⓘ/i }),
    );

    expect(
      screen.getAllByText(/O indicador é calculado pela soma das áreas/).length,
    ).toBeGreaterThan(0);
  });

  it("rodapé traz a fonte dos dados do Feedback", () => {
    renderPanel();

    expect(
      screen.getByText(
        "Fonte dos dados: Cadastro Nacional de Unidades de Conservação - CNUC (dezembro de 2026).",
      ),
    ).toBeInTheDocument();
  });

  it("filtro tem a Esfera e o Ano Todos", () => {
    renderPanel();

    expect(
      screen.getAllByRole("button", { name: /^Esfera/ }).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("button", { name: /^Ano.*Todos/ }).length,
    ).toBeGreaterThan(0);
  });

  it("o Ano começa com Todos e cada ano de criação marcados", () => {
    renderPanel();

    fireEvent.click(screen.getAllByRole("button", { name: /^Ano/ })[0]);

    ["Todos", "2025", "1961", "1947", "1946"].forEach((ano) => {
      expect(screen.getByRole("checkbox", { name: ano })).toBeChecked();
    });
    expect(screen.queryByRole("checkbox", { name: "2024" })).toBeNull();
  });

  it("desmarcar um ano o tira da lista e desmarca o Todos", () => {
    renderPanel();

    fireEvent.click(screen.getAllByRole("button", { name: /^Ano/ })[0]);
    fireEvent.click(screen.getByRole("checkbox", { name: "1947" }));

    expect(screen.getByRole("checkbox", { name: "1947" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Todos" })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: "2025" })).toBeChecked();
  });

  it("Todos desmarca a lista inteira", () => {
    renderPanel();

    fireEvent.click(screen.getAllByRole("button", { name: /^Ano/ })[0]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Todos" }));

    ["2025", "1961", "1947", "1946"].forEach((ano) => {
      expect(screen.getByRole("checkbox", { name: ano })).not.toBeChecked();
    });
  });

  it("nenhum ano marcado mostra o aviso e o atalho para marcar todos", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, anos: [] },
      resumo: null,
    });

    expect(screen.getByText(/Nenhum ano selecionado/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Marcar todos os anos" }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("button", { name: /^Ano.*Nenhum/ }).length,
    ).toBeGreaterThan(0);
  });

  it("o acumulado escreve a área total no último ponto", () => {
    renderPanel();

    expect(screen.getByText("25,06 Mi")).toBeInTheDocument();
  });

  it("o eixo do acumulado marca as décadas, não cada ano", () => {
    renderPanel();
    const card = screen
      .getByText(CONSERVACAO_CARD_TITLES.acumulado.title)
      .closest("article") as HTMLElement;
    const labels = [...card.querySelectorAll("svg text")].map(
      (text) => text.textContent,
    );

    expect(labels).toEqual(expect.arrayContaining(["1950", "1960", "2020"]));
    expect(labels).not.toContain("1947");
  });

  it("nome longo de UC aparece inteiro no balão", () => {
    renderPanel();
    const row = [...document.querySelectorAll("svg g")].find((group) =>
      group.textContent?.includes("Upaon"),
    ) as Element;

    fireEvent.pointerEnter(row, { clientX: 10, clientY: 10 });

    expect(screen.getAllByText(LONG_NAME).length).toBeGreaterThan(0);
  });
});
