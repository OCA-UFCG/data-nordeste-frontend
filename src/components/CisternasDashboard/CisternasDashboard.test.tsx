import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { comboboxOptions } from "@/components/Panel/filters/comboboxTestHelpers";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { cisternasBigNumbers } from "@/components/CisternasDashboard/CisternasBigNumbers";
import { CISTERNAS_CARD_TITLES } from "@/components/CisternasDashboard/cisternasTexts";
import { CisternasDashboard } from "@/components/CisternasDashboard/CisternasDashboard";
import { CISTERNAS_MAP_CLASSES } from "@/features/panels/cisternas/cisternasClasses";
import {
  CISTERNAS_YEAR_RANGE,
  emptyCisternasPanel,
  type CisternasMunicipio,
  type CisternasPanelData,
} from "@/features/panels/cisternas/cisternasPanel";
import { listYears } from "@/features/panels/territorialFilters";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/cisternas",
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

// Nordeste 2026 (gamma, 01/12/2026), reduzido: dois municípios do Ceará e de
// Pernambuco, os mesmos do fixture do loader.
const ITAPIPOCA: CisternasMunicipio = {
  cdMun: "2303709",
  uf: "CE",
  nome: "Itapipoca (CE)",
  total: 12789,
  abastecimento: 11780,
  producao: 964,
  escolares: 45,
};

const CARUARU: CisternasMunicipio = {
  cdMun: "2604106",
  uf: "PE",
  nome: "Caruaru (PE)",
  total: 6286,
  abastecimento: 5777,
  producao: 469,
  escolares: 40,
};

const PANEL: CisternasPanelData = {
  filters: { ano: 2026, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2303709", nome: "Itapipoca (CE)" }],
  resumo: {
    total: 1278849,
    abastecimento: 1108343,
    producao: 162612,
    escolares: 7894,
  },
  serie: [
    { ano: 2010, total: 356056 },
    { ano: 2020, total: 1160120 },
    { ano: 2026, total: 1278849 },
  ],
  mapa: [ITAPIPOCA, CARUARU],
  porMunicipio: [ITAPIPOCA, CARUARU],
};

const renderPanel = (data = PANEL) =>
  render(<CisternasDashboard data={data} catalogHref="/catalog" />);

const lastMapProps = (): PanelMapProps =>
  panelMapRenders[panelMapRenders.length - 1];

describe("cisternasBigNumbers", () => {
  it("shows the four numbers in the order of the Figma", () => {
    expect(cisternasBigNumbers(PANEL).map(({ value }) => value)).toEqual([
      "1.278.849",
      "1.108.343",
      "162.612",
      "7.894",
    ]);
  });

  it("uses the selection as caption", () => {
    expect(cisternasBigNumbers(PANEL)[0].caption).toBe("Nordeste · 2026");
  });

  it("leaves the values empty without cisternas", () => {
    const cells = cisternasBigNumbers(emptyCisternasPanel(PANEL.filters));

    expect(cells.every(({ value }) => value === null)).toBe(true);
  });
});

describe("CisternasDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("shows the four big numbers in full thousands", () => {
    renderPanel();

    ["1.278.849", "1.108.343", "162.612", "7.894"].forEach((value) => {
      expect(screen.getAllByText(value).length).toBeGreaterThan(0);
    });
  });

  it("renders the card titles of the panel", () => {
    renderPanel();

    Object.values(CISTERNAS_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it("paints the shared map with the fixed classes and the municipal totals", () => {
    renderPanel();

    const props = lastMapProps();

    expect(props).toMatchObject({ indicator: "valores", ano: 2026 });
    expect(props.classes).toBe(CISTERNAS_MAP_CLASSES);
    expect(props.values?.get("2303709")).toBe(12789);
    expect(props.stateValues).toBeUndefined();
  });

  // Figma "Novos painéis": o mapa de cisternas é o chapado.
  it("asks for the chapado map style for the cisternas card", () => {
    renderPanel();

    expect(lastMapProps().variant).toBe("flat");
  });

  it("gives the map card the mobile title for narrow screens", () => {
    renderPanel();

    expect(screen.getByText("Quantidade de cisternas entregues")).toBeTruthy();
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    renderPanel();

    act(() => lastMapProps().onRecorteChange({ uf: ["CE"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=CE"),
      expect.anything(),
    );
  });

  // A unidade acompanha as colunas: abaixo de 560 px do gráfico vai para o
  // subtítulo e o título do download; acima, o número inteiro e o período.
  it("puts the unit in the subtitle and the download title on a phone-width chart", () => {
    stubChartWidth(393);
    renderPanel();

    expect(screen.getByText("1,16")).toBeInTheDocument();
    expect(
      screen.getAllByText("Nordeste · valores em milhões").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", {
        name: `Mais opções: ${CISTERNAS_CARD_TITLES.evolucao} (milhões)`,
      }),
    ).toBeInTheDocument();
  });

  it("shows the full numbers and the period on a wide chart", () => {
    stubChartWidth(1200);
    renderPanel();

    expect(screen.getByText("1.160.120")).toBeInTheDocument();
    expect(screen.queryByText("1,16")).toBeNull();
    expect(
      screen.getAllByText("Nordeste · 2010 e 2020 e 2026").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", {
        name: `Mais opções: ${CISTERNAS_CARD_TITLES.evolucao}`,
      }),
    ).toBeInTheDocument();
  });

  it("offers only the years in CISTERNAS_YEAR_RANGE", () => {
    renderPanel();

    expect(comboboxOptions(screen.getByLabelText("Ano"), "Ano")).toEqual(
      listYears(CISTERNAS_YEAR_RANGE).map(String),
    );
  });

  it("opens the Veja análise without text", () => {
    renderPanel();

    const button = screen.getByRole("button", { name: /Veja análise/ });

    fireEvent.click(button);

    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain("Não há texto disponível para a combinação de filtros");
  });

  it("shows the no-data notice, the map alone and no Veja análise without cisternas", () => {
    renderPanel(emptyCisternasPanel(PANEL.filters));

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Veja análise/ })).toBeNull();
    expect(screen.queryByText(CISTERNAS_CARD_TITLES.uso)).toBeNull();
  });
});
