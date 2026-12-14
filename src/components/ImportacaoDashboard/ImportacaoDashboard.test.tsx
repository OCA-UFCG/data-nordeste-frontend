import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { importacaoBigNumbers } from "@/components/ImportacaoDashboard/ImportacaoBigNumbers";
import { ImportacaoDashboard } from "@/components/ImportacaoDashboard/ImportacaoDashboard";
import { IMPORTACAO_CARD_TITLES } from "@/components/ImportacaoDashboard/importacaoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyImportacaoPanel,
  type ImportacaoPanelData,
} from "@/features/panels/importacao/importacaoPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/importacao",
  useRouter: () => ({ push: vi.fn(), replace }),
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

const PERIODOS = {
  anos: [2026, 2025],
  meses: { 2026: [7, 8], 2025: [8] },
};

// Valores do protótipo (Nordeste), reduzidos.
const PANEL: ImportacaoPanelData = {
  ...emptyImportacaoPanel(
    { ano: 2026, area: "nordeste", mes: 8, visao: "geral" },
    PERIODOS,
  ),
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  secoes: [{ codigo: "V", nome: "Produtos minerais" }],
  geral: {
    totais: { fob: 3_740_000_000, kg: 3_350_000_000 },
    serieAnual: [
      { ano: 2025, fob: 2_220_000_000 },
      { ano: 2026, fob: 3_740_000_000 },
    ],
    paises: [{ nome: "Estados Unidos", iso: "840", fob: 1_710_000_000 }],
    secoes: [{ nome: "Produtos minerais", fob: 1.81e9, kg: 3e9 }],
    municipios: [{ code: "2607208", uf: "PE", fob: 5.5e8 }],
  },
  produto: {
    totais: { fob: 2_920_000_000, kg: 3_060_000_000 },
    serieValorMedio: [
      { mes: 7, valor: 0.95 },
      { mes: 8, valor: 0.99 },
    ],
    valorMedio: [{ nome: "Titânio", valor: 11_770 }],
    maioresMunicipios: [{ code: "2111300", nome: "São Luís (MA)", fob: 6e8 }],
    produtosFob: [{ nome: "Óleos de petróleo", fob: 1.15e9, kg: 9.8e8 }],
    produtosKg: [{ nome: "Hulhas", fob: 1e8, kg: 3.3e8 }],
  },
};

const renderPanel = (data = PANEL) =>
  render(<ImportacaoDashboard data={data} catalogHref="/catalog" />);

const abrirAba = (nome: string) =>
  fireEvent.click(screen.getByRole("tab", { name: nome }));

const temCard = (title: string) =>
  expect(screen.getAllByText(title).length).toBeGreaterThan(0);

describe("importacaoBigNumbers", () => {
  it("mostra valor e peso, com o domicílio fiscal na aba Geral", () => {
    const [fob, kg] = importacaoBigNumbers(PANEL.geral.totais, "x", "geral");

    expect(fob.value).toBe("$3,74 Bi");
    expect(fob.label).toBe(IMPORTACAO_CARD_TITLES.fobGeral);
    expect(kg.label).toBe(IMPORTACAO_CARD_TITLES.kgGeral);
    expect(kg.value).toBe("3,35 Bi");
  });

  it("sem importação, fica sem valor", () => {
    const [fob] = importacaoBigNumbers({ fob: 0, kg: 0 }, "x", "produto");

    expect(fob.value).toBeNull();
  });
});

describe("ImportacaoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });

  it("tem só as duas abas do protótipo", () => {
    renderPanel();

    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Geral",
      "Por produto",
    ]);
  });

  it("abre na aba Geral com série, mapa, países e seções", () => {
    renderPanel();

    [
      IMPORTACAO_CARD_TITLES.serieAnual,
      IMPORTACAO_CARD_TITLES.mapa,
      IMPORTACAO_CARD_TITLES.paises,
      IMPORTACAO_CARD_TITLES.secoes,
    ].forEach(temCard);
    expect(screen.getAllByLabelText("Lista com rolagem")).toHaveLength(2);
    expect(screen.queryByLabelText("Seção")).toBeNull();
  });

  it("troca para Por produto sem consultar o banco e leva a aba para a URL", () => {
    const replaceState = vi.spyOn(window.history, "replaceState");

    renderPanel();
    abrirAba("Por produto");

    [
      IMPORTACAO_CARD_TITLES.serieValorMedio,
      IMPORTACAO_CARD_TITLES.valorMedio,
      IMPORTACAO_CARD_TITLES.municipios,
      IMPORTACAO_CARD_TITLES.produtosFob,
      IMPORTACAO_CARD_TITLES.produtosKg,
    ].forEach(temCard);
    expect(screen.getAllByText("Seção").length).toBeGreaterThan(0);
    expect(replaceState).toHaveBeenCalledWith(
      null,
      "",
      "/demo/importacao?visao=produto",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("pinta o mapa com o valor importado e o zoom vira filtro", () => {
    renderPanel();
    const props = panelMapRenders.at(-1)!;

    expect(props.values?.get("2607208")).toBe(5.5e8);
    act(() => props.onRecorteChange({ uf: ["PE"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringMatching(/uf=PE/),
      expect.anything(),
    );
  });

  // Regressão: mesmo hook da Exportação (useComexDashboard); o mapa omite
  // `uf` ao subir de nível, e o estado antigo não pode sobreviver.
  it("o clique no vazio com um estado escolhido volta à área", () => {
    renderPanel({ ...PANEL, filters: { ...PANEL.filters, uf: ["PE"] } });

    act(() => panelMapRenders.at(-1)!.onRecorteChange({ uf: [], mun: [] }));

    expect(replace).toHaveBeenLastCalledWith(
      expect.not.stringMatching(/uf=/),
      expect.anything(),
    );
  });

  // As faixas novas (≤ 10 mil … > 1 Bi) são só da Exportação (12/2026).
  it("mantém as faixas do comércio exterior na legenda do mapa", () => {
    renderPanel();

    expect(panelMapRenders.at(-1)!.classes?.[0].label).toBe("0 – 10 mil");
  });

  it("sem importação, mostra o aviso com o atalho para o padrão", () => {
    renderPanel({
      ...PANEL,
      geral: { ...PANEL.geral, totais: { fob: 0, kg: 0 } },
    });

    expect(screen.getByText(/não há importação registrada/)).toBeTruthy();
    expect(screen.getByText("Ver Nordeste · agosto de 2026")).toBeTruthy();
  });
});
