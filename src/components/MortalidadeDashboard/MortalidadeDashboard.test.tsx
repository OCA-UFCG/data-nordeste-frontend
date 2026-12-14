import { act, fireEvent, render, screen } from "@testing-library/react";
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
      "Baixo",
      "Médio",
      "Alto",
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
