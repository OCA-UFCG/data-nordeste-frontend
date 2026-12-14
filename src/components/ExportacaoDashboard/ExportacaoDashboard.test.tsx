import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { exportacaoBigNumbers } from "@/components/ExportacaoDashboard/ExportacaoBigNumbers";
import { ExportacaoDashboard } from "@/components/ExportacaoDashboard/ExportacaoDashboard";
import {
  EXPORTACAO_CARD_TITLES,
  EXPORTACAO_INFO,
} from "@/components/ExportacaoDashboard/exportacaoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyExportacaoPanel,
  type ExportacaoPanelData,
} from "@/features/panels/exportacao/exportacaoPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/exportacao",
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

// O mapa-múndi é MapLibre (WebGL), que o jsdom não desenha: o motor nunca
// fica pronto, e o card monta só o quadro e os botões de basemap.
vi.mock("@/lib/worldMapEngine", () => ({
  createWorldMapEngine: () => () => undefined,
}));

// O globo mede o quadro com ResizeObserver de verdade; aqui basta o lugar dele.
vi.mock("@/components/ExportacaoDashboard/WorldGlobeCanvas", () => ({
  WorldGlobeCanvas: ({ label }: { label: string }) => (
    <div role="img" aria-label={label} />
  ),
}));

// A malha mundial que o card baixa de /maps; vazia basta para o card montar.
class WorldMeshFetchFake {
  readonly urls: string[] = [];

  readonly fetch = async (url: string) => {
    this.urls.push(url);

    return { json: async () => ({ features: [] }) };
  };
}

const PERIODOS = {
  anos: [2026, 2025],
  meses: { 2026: [7, 8], 2025: [8] },
};

// Nordeste em agosto de 2026 no gamma (02/12/2026), reduzido.
const PANEL: ExportacaoPanelData = {
  ...emptyExportacaoPanel(
    { ano: 2026, area: "nordeste", mes: 8, visao: "geral" },
    PERIODOS,
  ),
  ufs: [{ sigla: "BA", nome: "Bahia" }],
  secoes: [{ codigo: "V", nome: "Produtos minerais" }],
  geral: {
    totais: { fob: 3_010_264_161, kg: 4_747_076_700 },
    serieAnual: [
      { ano: 2025, fob: 2_500_000_000 },
      { ano: 2026, fob: 3_010_264_161 },
    ],
    paises: [{ nome: "China", iso: "156", fob: 900_000_000 }],
    estados: [{ sigla: "BA", nome: "Bahia", fob: 1_600_000_000 }],
    secoesFob: [{ nome: "Produtos minerais", fob: 8e8, kg: 3e9 }],
    secoesKg: [{ nome: "Produtos minerais", fob: 8e8, kg: 3e9 }],
  },
  produto: {
    totais: { fob: 3_010_264_161, kg: 4_747_076_700 },
    serieMensal: [
      { mes: 7, fob: 2.9e9, kg: 4e9 },
      { mes: 8, fob: 3_010_264_161, kg: 4_747_076_700 },
    ],
    valorMedio: [{ nome: "Ouro", valor: 117_551.24 }],
    produtosFob: [{ nome: "Ouro", fob: 470_204_960, kg: 4000 }],
    produtosKg: [{ nome: "Soja", fob: 4e8, kg: 9e8 }],
  },
  mercado: {
    municipios: [{ code: "2927408", uf: "BA", fob: 5e8 }],
    fatias: [{ sigla: "BA", nome: "Bahia", partes: { 2025: 50, 2026: 53 } }],
    anosFatia: [2025, 2026],
    destinos: [{ nome: "China", iso: "156", fob: 900_000_000 }],
  },
};

const renderPanel = (data = PANEL) =>
  render(<ExportacaoDashboard data={data} catalogHref="/catalog" />);

const abrirAba = (nome: string) =>
  fireEvent.click(screen.getByRole("tab", { name: nome }));

describe("exportacaoBigNumbers", () => {
  it("mostra valor e peso, com o domicílio fiscal na aba Geral", () => {
    const [fob, kg] = exportacaoBigNumbers(PANEL.geral.totais, "x", true);

    expect(fob.value).toBe("$3,01 Bi");
    expect(fob.label).toBe(EXPORTACAO_CARD_TITLES.fobGeral);
    expect(kg.value).toBe("4,75 Bi");
  });

  // Feedback dos painéis (12/2026): sem o "(Kg)" no título, o ícone do peso
  // diz a grandeza; o cifrão fica só no valor FOB.
  // Feedback de conteúdo (12/2026): só a aba Geral (com o domicílio fiscal)
  // ganhou os ⓘ novos; a Produto segue com os de antes.
  it("usa os ⓘ novos só nos big numbers da aba Geral", () => {
    const geral = exportacaoBigNumbers(PANEL.geral.totais, "x", true);
    const produto = exportacaoBigNumbers(PANEL.geral.totais, "x", false);
    const { container } = render(<>{geral.map((cell) => cell.info)}</>);

    expect(
      Array.from(container.querySelectorAll("b"), (bold) => bold.textContent),
    ).toEqual([
      "valor líquido ",
      "Free",
      " on Board (FOB)",
      "Peso líquido total",
    ]);
    expect(produto[0].info).toBe(EXPORTACAO_INFO.fob);
    expect(produto[1].info).toBe(EXPORTACAO_INFO.kg);
  });

  it("usa o cifrão no valor e o peso no big number do peso", () => {
    const [fob, kg] = exportacaoBigNumbers(PANEL.geral.totais, "x", true);

    expect(fob.icon).toBe("usd");
    expect(kg.icon).toBe("peso");
  });

  it("sem exportação, fica sem valor", () => {
    const [fob] = exportacaoBigNumbers({ fob: 0, kg: 0 }, "x", false);

    expect(fob.value).toBeNull();
  });
});

describe("ExportacaoDashboard", () => {
  const mesh = new WorldMeshFetchFake();

  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    vi.stubGlobal("fetch", mesh.fetch);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("abre na aba Geral com os cards do Figma", () => {
    renderPanel();

    [
      EXPORTACAO_CARD_TITLES.mundo,
      EXPORTACAO_CARD_TITLES.serieAnual,
      EXPORTACAO_CARD_TITLES.estados,
      EXPORTACAO_CARD_TITLES.secoesFob,
      EXPORTACAO_CARD_TITLES.secoesKg,
    ].forEach((title) =>
      expect(screen.getAllByText(title).length).toBeGreaterThan(0),
    );
    expect(mesh.urls).toContain("/maps/mundo-50m.json");
    expect(screen.queryByText(EXPORTACAO_CARD_TITLES.fatia)).toBeNull();
  });

  // Feedback do painel (12/2026): o "Mapa" ganha o basemap dos outros
  // painéis; o "Globo" (d3) não tem ladrilhos, então fica sem os botões.
  it("mostra Padrão e Satélite no Mapa-múndi, e não no Globo", async () => {
    renderPanel();

    expect(
      await screen.findByRole("button", { name: "Satélite" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Globo" }));

    expect(screen.queryByRole("button", { name: "Satélite" })).toBeNull();
  });

  // Feedback dos painéis (12/2026): a legenda do mapa-múndi diz que as faixas
  // são do valor FOB em dólares.
  it("dá título em dólares à legenda do mapa-múndi", async () => {
    renderPanel();

    const titulo = await screen.findByText("Valor líquido FOB (US$)", {
      selector: "p",
    });

    expect(titulo.nextElementSibling).toHaveTextContent("≤ 10 mil");
  });

  // Feedback dos painéis (12/2026): a linha "Fonte dos dados" acima do botão
  // do catálogo, como na imunização.
  it("mostra a fonte dos dados acima do botão do catálogo", () => {
    renderPanel();

    const fonte = screen.getByText(
      "Fonte dos dados: Secretaria de Comércio Exterior (SECEX).",
    );
    const catalogo = screen.getByRole("link", {
      name: "Acessar o catálogo de dados",
    });

    expect(
      fonte.compareDocumentPosition(catalogo) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("troca de aba sem consultar o banco e leva a aba para a URL", () => {
    const replaceState = vi.spyOn(window.history, "replaceState");

    renderPanel();
    abrirAba("Produto");

    expect(
      screen.getAllByText(EXPORTACAO_CARD_TITLES.valorMedio).length,
    ).toBeGreaterThan(0);
    expect(replaceState).toHaveBeenCalledWith(
      null,
      "",
      "/demo/exportacao?visao=produto",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("mostra a Seção só fora da aba Geral", () => {
    renderPanel();

    expect(screen.queryByLabelText("Seção")).toBeNull();
    abrirAba("Mercado");

    expect(screen.getAllByText("Seção").length).toBeGreaterThan(0);
  });

  it("na aba Mercado, o zoom do mapa vira filtro com a aba", () => {
    renderPanel();
    abrirAba("Mercado");

    act(() => panelMapRenders.at(-1)!.onRecorteChange({ uf: ["BA"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringMatching(/uf=BA.*visao=mercado/),
      expect.anything(),
    );
  });

  // Regressão (feedback 12/2026): o mapa omite `uf` e `mun` ao subir de nível
  // (clique no vazio com um estado escolhido), e juntar isso por cima da
  // seleção mantinha o estado antigo. Como no analfabetismo, volta à área.
  it("o clique no vazio com um estado escolhido volta à área", () => {
    renderPanel({ ...PANEL, filters: { ...PANEL.filters, uf: ["BA"] } });
    abrirAba("Mercado");

    act(() => panelMapRenders.at(-1)!.onRecorteChange({ uf: [], mun: [] }));

    expect(replace).toHaveBeenLastCalledWith(
      expect.not.stringMatching(/uf=/),
      expect.anything(),
    );
  });

  it("clicar de novo no município escolhido volta ao estado dele", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, uf: ["BA"], mun: ["2927408"] },
    });
    abrirAba("Mercado");

    act(() => panelMapRenders.at(-1)!.onRecorteChange({ uf: ["BA"], mun: [] }));

    expect(replace).toHaveBeenLastCalledWith(
      expect.not.stringMatching(/mun=/),
      expect.anything(),
    );
  });

  // Feedback de conteúdo (12/2026): o ⓘ do mapa da aba Mercado define o valor
  // FOB, com o termo em negrito, e explica o domicílio fiscal em outro
  // parágrafo.
  it("explica o valor FOB e o domicílio fiscal no ⓘ do mapa municipal", () => {
    renderPanel();
    abrirAba("Mercado");

    const card = screen
      .getAllByText(EXPORTACAO_CARD_TITLES.mapa)[0]
      .closest<HTMLElement>("section, article, [class*='rounded']");

    fireEvent.click(
      within(card!).getByRole("button", { name: "Sobre este gráfico" }),
    );
    const info = screen.getByRole("dialog");

    expect(
      Array.from(info.querySelectorAll("b"), (bold) => bold.textContent).join(
        "",
      ),
    ).toBe("valor líquido Free on Board (FOB)");
    expect(info.querySelector("b > i")?.textContent).toBe("Free");
    expect(info.querySelectorAll("p")).toHaveLength(2);
    expect(info).toHaveTextContent(
      "sem incluir os custos de frete e seguro internacionais.",
    );
    expect(info).toHaveTextContent(
      "considera o domicílio fiscal da empresa exportadora",
    );
  });

  it("pinta o mapa municipal com o valor e soma o estado", () => {
    renderPanel();
    abrirAba("Mercado");

    const props = panelMapRenders.at(-1)!;

    expect(props.values?.get("2927408")).toBe(5e8);
    expect(props.stateValues?.get("BA")).toBe(5e8);
  });

  // Feedback do painel (12/2026): a consulta só traz quem exportou no mês;
  // o município fora dela exportou $0, não é "Sem dado".
  it("trata o município sem exportação no mês como $0", () => {
    renderPanel();
    abrirAba("Mercado");

    expect(panelMapRenders.at(-1)!.missingValue).toBe(0);
  });

  it("usa as faixas da Exportação na legenda do mapa municipal", () => {
    renderPanel();
    abrirAba("Mercado");

    expect(panelMapRenders.at(-1)!.classes?.at(-1)?.label).toBe("> 1 Bi");
  });

  it("sem exportação, mostra o aviso com o atalho para o padrão", () => {
    renderPanel({
      ...PANEL,
      geral: { ...PANEL.geral, totais: { fob: 0, kg: 0 } },
    });

    expect(screen.getByText(/não há exportação registrada/)).toBeTruthy();
    expect(screen.getByText("Ver Nordeste · agosto de 2026")).toBeTruthy();
  });
});
