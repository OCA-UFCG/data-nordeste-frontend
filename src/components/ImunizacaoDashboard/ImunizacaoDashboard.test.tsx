import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { imunizacaoBigNumbers } from "@/components/ImunizacaoDashboard/ImunizacaoBigNumbers";
import { ImunizacaoDashboard } from "@/components/ImunizacaoDashboard/ImunizacaoDashboard";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyImunizacaoPanel,
  type ImunizacaoPanelData,
} from "@/features/panels/imunizacao/imunizacaoPanel";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/imunizacao",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// O mapa é MapLibre (canvas); o dublê só marca onde ele fica.
vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: () => <div data-testid="panel-map" />,
}));

// Totais do Nordeste 2025 (README); o resto reduzido a uma linha de cada.
const PANEL: ImunizacaoPanelData = {
  ...emptyImunizacaoPanel({ ano: 2025, area: "nordeste" }),
  totais: { doses: 16_569_868, publico: 24_157_178 },
  publicos: [{ publicoAlvo: "Ao nascer", doses: 1_000, publico: 1_200 }],
  vacinas: [{ vacina: "BCG", cobertura: 115.23, meta: 90 }],
  mapa: [{ code: "2900207", name: "Abaré", uf: "BA", cobertura: 120 }],
};

// Linha "Imunização" da tabela "Fontes dos painéis" (feedback, 12/2026).
const SOURCE_LINE =
  "Fonte dos dados: Ministério da Saúde (MS). Secretaria de Vigilância em Saúde e Ambiente (SVSA). Departamento do Programa Nacional de Imunizações (DPNI) - Cobertura Vacinal por Município de Residência.";

const renderPanel = (data = PANEL) =>
  render(<ImunizacaoDashboard data={data} catalogHref="/catalog" />);

describe("imunizacaoBigNumbers", () => {
  // Feedback dos painéis (12/2026): era "Quantidade de doses aplicadas".
  it("names the doses card as the feedback asks", () => {
    expect(imunizacaoBigNumbers(PANEL, "Nordeste · 2025")[0].label).toBe(
      "Doses aplicadas",
    );
  });
});

describe("ImunizacaoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
  });
  afterEach(() => vi.unstubAllGlobals());

  // Feedback dos painéis (12/2026): a explicação já está no ⓘ do mapa.
  it("shows no note under the map legend", () => {
    renderPanel();

    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(/Cobertura acima de 100%/)).toBeNull();
  });

  // 2023 tem o aviso de vacinas ausentes antes dos cards.
  it.each([2023, 2025])("renders the card titles of the panel in %s", (ano) => {
    renderPanel({ ...PANEL, filters: { ...PANEL.filters, ano } });

    [
      "População-alvo",
      "Meta e doses aplicadas por público-alvo",
      "Cobertura vacinal",
    ].forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  // Feedback dos painéis (12/2026): a linha de 100% confundia o leitor.
  it("draws the vaccine bars without the 100% reference line", () => {
    renderPanel();

    expect(
      screen.getByText("Cobertura vacinal por tipo de vacina"),
    ).toBeTruthy();
    expect(screen.queryByText(/Linha tracejada/)).toBeNull();
  });

  // Sem a linha de 100%, a escala continua indo até 100%: uma vacina em 50%
  // ocupa metade do trilho, não a largura toda.
  it("keeps the vaccine scale up to 100% when every vaccine is below it", () => {
    const firstBarWidth = (vacinas: ImunizacaoPanelData["vacinas"]) => {
      const { unmount } = renderPanel({ ...PANEL, vacinas });
      const chart = screen.getByRole("group", {
        name: "Cobertura vacinal por tipo de vacina",
      });
      const width = Number(chart.querySelector("rect")?.getAttribute("width"));
      unmount();

      return width;
    };
    const bcg = { vacina: "BCG", cobertura: 50, meta: 90 };
    const penta = { vacina: "Penta", cobertura: 100, meta: 95 };

    expect(firstBarWidth([bcg])).toBeCloseTo(firstBarWidth([bcg, penta]));
  });

  // Feedback dos painéis (12/2026), aba "Fontes dos painéis": a linha volta
  // acima do botão do catálogo (reverte a decisão de 30/11/2026).
  it("shows the data source line above the catalog button", () => {
    renderPanel();

    const line = screen.getByText(SOURCE_LINE);
    const link = screen.getByRole("link", {
      name: "Acessar o catálogo de dados",
    });

    expect(
      line.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps the data source line without target population", () => {
    renderPanel(emptyImunizacaoPanel(PANEL.filters));

    expect(screen.getByText(/não há dados de vacinação/)).toBeTruthy();
    expect(screen.getByText(SOURCE_LINE)).toBeTruthy();
  });
});
