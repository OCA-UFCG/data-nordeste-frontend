import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chooseComboboxOption } from "@/components/Panel/filters/comboboxTestHelpers";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { mortalidadeBigNumbers } from "@/components/MortalidadeDashboard/MortalidadeBigNumbers";
import { MortalidadeDashboard } from "@/components/MortalidadeDashboard/MortalidadeDashboard";
import { MORTALIDADE_CARD_TITLES } from "@/components/MortalidadeDashboard/mortalidadeTexts";
import {
  emptyMortalidadePanel,
  type MortalidadePanelData,
} from "@/features/panels/mortalidade/mortalidadePanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/mortalidade-infantil",
  useRouter: () => ({ push: vi.fn(), replace }),
  useSearchParams: () => new URLSearchParams(),
}));

// O mapa é MapLibre (canvas); o dublê só guarda as props da última montagem.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

const PARARI = {
  cdMun: "2510659",
  uf: "PB",
  nome: "Parari (PB)",
  nascidos: 18,
  obitos: 2,
  taxa: 2000 / 18,
};

const JOAO_PESSOA = {
  cdMun: "2507507",
  uf: "PB",
  nome: "João Pessoa (PB)",
  nascidos: 1000,
  obitos: 10,
  taxa: 10,
};

// Nordeste em 2025 no gamma (30/11/2026), reduzido.
const PANEL: MortalidadePanelData = {
  filters: { ano: 2025, area: "nordeste" },
  ufs: [{ sigla: "PB", nome: "Paraíba" }],
  municipios: [{ cdMun: "2510659", nome: "Parari (PB)" }],
  resumo: { nascidos: 679235, obitos: 8907, taxa: 8907 / 679.235 },
  serie: [
    { ano: 2010, nascidos: 841140, obitos: 13098, taxa: 13098 / 841.14 },
    { ano: 2025, nascidos: 679235, obitos: 8907, taxa: 8907 / 679.235 },
  ],
  estados: [
    { uf: "BA", obitos: 2335 },
    { uf: "SE", obitos: 442 },
  ],
  ranking: [PARARI],
  mapa: [PARARI, JOAO_PESSOA],
};

// Trechos em negrito de um ⓘ, na ordem do texto.
const boldTexts = (info: HTMLElement) =>
  Array.from(info.querySelectorAll("b"), (bold) => bold.textContent);

const renderPanel = (data = PANEL) =>
  render(<MortalidadeDashboard data={data} catalogHref="/catalog" />);

const lastMapProps = () => panelMapRenders[panelMapRenders.length - 1];

describe("mortalidadeBigNumbers", () => {
  it("shows the three numbers of the Figma", () => {
    const cells = mortalidadeBigNumbers(PANEL);

    expect(cells.map(({ value }) => value)).toEqual([
      "679 mil",
      "8,9 mil",
      "13,11",
    ]);
    expect(cells[0].caption).toBe("Nordeste · 2025");
    expect(cells[2].caption).toBe("Óbitos por 1.000 nascidos vivos · 2025");
  });

  // Revisão de conteúdo (11/12): o ⓘ da taxa explica como ela é calculada,
  // com o nome do indicador em negrito.
  it("explains how the rate is calculated in its ⓘ", () => {
    const { container } = render(<>{mortalidadeBigNumbers(PANEL)[2].info}</>);

    expect(container).toHaveTextContent(
      /^A taxa de mortalidade infantil expressa/,
    );
    expect(container).toHaveTextContent(
      "multiplicando-se o resultado por 1.000",
    );
    expect(container.querySelector("b")?.textContent).toBe(
      "taxa de mortalidade infantil",
    );
  });

  it("leaves the values empty without live births", () => {
    const cells = mortalidadeBigNumbers(emptyMortalidadePanel(PANEL.filters));

    expect(cells.every(({ value }) => value === null)).toBe(true);
  });
});

describe("MortalidadeDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("paints the map with the municipal rates and the three classes", () => {
    renderPanel();

    const props = lastMapProps();

    expect(props).toMatchObject({ indicator: "valores", ano: 2025 });
    expect(props.values?.get("2510659")?.toFixed(2)).toBe("111.11");
    expect(props.classes?.map(({ label }) => label)).toEqual([
      "Baixa (< 20)",
      "Média (≥ 20 - < 50)",
      "Alta (≥ 50)",
    ]);
  });

  // Regressão: sem `stateValues`, o hover do estado somava as taxas
  // municipais (111,11 + 10 = 121,11 para a PB deste painel).
  it("gives the map each state's rate from the summed counts", () => {
    renderPanel();

    expect(lastMapProps().stateValues?.get("PB")?.toFixed(2)).toBe("11.79");
  });

  // Revisão de conteúdo (11/12): o tooltip usa o nome do indicador, não a
  // unidade ("Óbitos por mil nascidos vivos").
  it("names the indicator in the map tooltip", () => {
    renderPanel();

    expect(lastMapProps().valueLabel).toBe("Taxa de mortalidade infantil");
  });

  // Revisão de conteúdo (11/12): o ⓘ do ranking diz a ordem dos municípios.
  it("tells the ranking order in the ranking ⓘ", () => {
    renderPanel();

    const card = screen
      .getAllByText(MORTALIDADE_CARD_TITLES.ranking)[0]
      .closest<HTMLElement>("section, article, [class*='rounded']");

    fireEvent.click(
      within(card!).getByRole("button", { name: "Sobre este gráfico" }),
    );

    const info = screen.getByRole("dialog");

    expect(info).toHaveTextContent(
      "Os municípios são ordenados da maior para a menor taxa.",
    );
    expect(boldTexts(info)).toEqual(["maiores taxas de mortalidade infantil"]);
  });

  // Revisão de conteúdo (11/12): o ⓘ dos estados define óbito infantil e diz
  // a ordem das barras.
  it("defines infant deaths and the bar order in the states ⓘ", () => {
    renderPanel();

    const card = screen
      .getAllByText(MORTALIDADE_CARD_TITLES.estados)[0]
      .closest<HTMLElement>("section, article, [class*='rounded']");

    fireEvent.click(
      within(card!).getByRole("button", { name: "Sobre este gráfico" }),
    );

    const info = screen.getByRole("dialog");

    expect(info).toHaveTextContent("considerando o ano selecionado");
    expect(info).toHaveTextContent("do maior para o menor número de óbitos");
    expect(boldTexts(info)).toEqual(["óbitos infantis"]);
  });

  // Revisão de conteúdo (11/12): o ⓘ da série cita os anos que ela tem e
  // explica o cálculo da taxa.
  it("names the series years and the formula in the series ⓘ", () => {
    renderPanel();

    const card = screen
      .getAllByText(MORTALIDADE_CARD_TITLES.serie)[0]
      .closest<HTMLElement>("section, article, [class*='rounded']");

    fireEvent.click(
      within(card!).getByRole("button", { name: "Sobre este gráfico" }),
    );

    const info = screen.getByRole("dialog");

    expect(info).toHaveTextContent("dados de 2010 e do período de 2020 a 2025");
    expect(info).toHaveTextContent("multiplicando-se o resultado por 1.000");
    expect(boldTexts(info)).toEqual(["Taxa de mortalidade infantil"]);
  });

  // Revisão de conteúdo (11/12): o ⓘ do mapa explica a taxa num parágrafo e
  // lista as três categorias à parte, com o nome em negrito.
  it("lists the three rate categories in bold in the map ⓘ", () => {
    renderPanel();

    const card = screen
      .getAllByText(MORTALIDADE_CARD_TITLES.map)[0]
      .closest<HTMLElement>("section, article, [class*='rounded']");

    fireEvent.click(
      within(card!).getByRole("button", { name: "Sobre este gráfico" }),
    );

    const info = screen.getByRole("dialog");

    expect(info).toHaveTextContent("Distribuição espacial da taxa");
    expect(
      within(info)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "Baixa: menos de 20 óbitos por 1.000 nascidos vivos;",
      "Média: de 20 a menos de 50 óbitos por 1.000 nascidos vivos;",
      "Alta: 50 ou mais óbitos por 1.000 nascidos vivos.",
    ]);
    expect(boldTexts(info)).toEqual([
      "taxa de mortalidade infantil",
      "Taxa de Mortalidade Infantil",
      "Baixa:",
      "Média:",
      "Alta:",
    ]);
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    renderPanel();

    act(() => lastMapProps().onRecorteChange({ uf: ["PB"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=PB"),
      expect.anything(),
    );
  });

  it("offers only the DATASUS years", () => {
    renderPanel();

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("ano=2010"),
      expect.anything(),
    );
  });

  // Revisão de conteúdo (Jéssica, 11/12): o rodapé cita a fonte dos dados,
  // como na aba "Fontes dos painéis", acima do botão do catálogo.
  it("cites DATASUS as the data source in the footer", () => {
    renderPanel();

    expect(
      screen.getByText(
        "Fonte dos dados: Departamento de Informática do SUS (DATASUS).",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Acessar o catálogo de dados" }),
    ).toBeInTheDocument();
  });

  it("renders every card of the Figma", () => {
    renderPanel();

    Object.values(MORTALIDADE_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(screen.getByText("Parari (PB)")).toBeInTheDocument();
    expect(screen.getByText("0,4 mil")).toBeInTheDocument();
  });

  // A série do DATASUS tem 2010 e 2020 a 2025: "2010 a 2025" no subtítulo
  // diria que há dado de 2011 a 2019.
  it("names only the years the series has in the subtitle", () => {
    renderPanel();

    expect(
      screen.getByText(
        "Nordeste · 2010 e 2025 · óbitos por 1.000 nascidos vivos",
      ),
    ).toBeInTheDocument();
  });

  it("breaks a long municipality name in two lines on a phone", () => {
    stubChartWidth(329);
    const cedro = {
      ...PARARI,
      cdMun: "2801306",
      nome: "Cedro de São João (SE)",
    };

    renderPanel({ ...PANEL, ranking: [cedro] });

    expect(screen.getByText("Cedro de São João")).toBeInTheDocument();
    expect(screen.getByText("(SE)")).toBeInTheDocument();
  });

  it("shows the no-data notice and only the map without live births", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(MORTALIDADE_CARD_TITLES.estados)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));
    expect(screen.getByText(/Não há texto disponível/)).toBeTruthy();
  });
});
