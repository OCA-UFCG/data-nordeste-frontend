import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { balancaBigNumbers } from "@/components/BalancaDashboard/BalancaBigNumbers";
import { BalancaDashboard } from "@/components/BalancaDashboard/BalancaDashboard";
import { BALANCA_CARD_TITLES } from "@/components/BalancaDashboard/balancaTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  type BalancaPanelData,
  emptyBalancaPanel,
} from "@/features/panels/balanca/balancaPanel";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/exportacao-importacao",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// O mapa municipal é MapLibre (canvas); o dublê só guarda as props.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

const PERIODOS = { anos: [2026, 2025], meses: { 2026: [7, 8] } };

const FILTERS = { ano: 2026, area: "nordeste" as const, mes: 8 };

// Nordeste em agosto de 2026 no gamma (04/12/2026), arredondado.
const PANEL: BalancaPanelData = {
  ...emptyBalancaPanel(FILTERS, PERIODOS),
  totais: { exportacao: 3_010_264_161, importacao: 2_868_346_755 },
  serieMensal: [
    { mes: 7, exportacao: 2.68e9, importacao: 2.81e9 },
    { mes: 8, exportacao: 3.01e9, importacao: 2.87e9 },
  ],
  serieAnual: [
    { ano: 2025, exportacao: 24.78e9, importacao: 27.28e9 },
    { ano: 2026, exportacao: 18.11e9, importacao: 19.58e9 },
  ],
  mapa: [{ code: "2927408", uf: "BA", corrente: 5e8 }],
};

describe("balancaBigNumbers", () => {
  it("mostra saldo e corrente do mês", () => {
    const [saldo, corrente] = balancaBigNumbers(PANEL.totais, "x");

    expect(saldo.value).toBe("$141,92 Mi");
    expect(corrente.value).toBe("$5,88 Bi");
  });

  it("mostra o déficit com o sinal de menos", () => {
    const [saldo] = balancaBigNumbers(
      { exportacao: 2.59e9, importacao: 2.87e9 },
      "x",
    );

    expect(saldo.value).toBe("−$280,00 Mi");
  });

  it("sem comércio exterior, fica sem valor", () => {
    expect(
      balancaBigNumbers({ exportacao: 0, importacao: 0 }, "x")[0].value,
    ).toBeNull();
  });
});

describe("BalancaDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("mostra os cards do protótipo e pinta o mapa com a corrente", () => {
    render(<BalancaDashboard data={PANEL} catalogHref="/catalog" />);

    [
      BALANCA_CARD_TITLES.saldoMensal,
      BALANCA_CARD_TITLES.saldoAnual,
      BALANCA_CARD_TITLES.correnteMensal,
      BALANCA_CARD_TITLES.correnteAnual,
    ].forEach((title) =>
      expect(screen.getAllByText(title).length).toBeGreaterThan(0),
    );
    expect(
      screen.getAllByText("Nordeste · 2025 a 2026 (2026 até agosto)").length,
    ).toBe(2);
    expect(panelMapRenders.at(-1)?.values?.get("2927408")).toBe(5e8);
  });

  // Revisão de conteúdo (Jéssica, 11/12/2026): o rodapé cita a fonte dos
  // dados, como na aba "Fontes dos painéis", e as faixas do mapa são as da
  // balança.
  it("cita a SECEX no rodapé e usa as faixas próprias no mapa", () => {
    render(<BalancaDashboard data={PANEL} catalogHref="/catalog" />);

    expect(
      screen.getByText(
        "Fonte dos dados: Secretaria de Comércio Exterior (SECEX).",
      ),
    ).toBeInTheDocument();
    expect(panelMapRenders.at(-1)?.classes?.at(-1)?.label).toBe("> US$ 1 Bi");
  });

  it("abre o Veja análise com o texto do ano escolhido", () => {
    render(<BalancaDashboard data={PANEL} catalogHref="/catalog" />);
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByText(/Em 2026 \(até agosto\), o recorte selecionado/),
    ).toBeInTheDocument();
  });

  it("sem exportação nem importação, avisa e deixa só o mapa", () => {
    render(
      <BalancaDashboard
        data={{ ...PANEL, totais: { exportacao: 0, importacao: 0 } }}
        catalogHref="/catalog"
      />,
    );

    expect(
      screen.getByText(/não há exportação nem importação registrada/),
    ).toBeInTheDocument();
    expect(screen.queryByText(BALANCA_CARD_TITLES.saldoMensal)).toBeNull();
    expect(screen.getByTestId("panel-map")).toBeInTheDocument();
  });
});
