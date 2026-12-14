import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { idhmBigNumbers } from "@/components/IdhmDashboard/IdhmBigNumbers";
import { IdhmDashboard } from "@/components/IdhmDashboard/IdhmDashboard";
import { IDHM_CARD_TITLES } from "@/components/IdhmDashboard/idhmTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyIdhmPanel,
  type IdhmPanelData,
} from "@/features/panels/idhm/idhmPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/idhm",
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

// Recife no datane (01/12/2026), reduzido.
const PANEL: IdhmPanelData = {
  filters: { ano: 2010, area: "sudene", uf: ["PE"], mun: ["2611606"] },
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  municipios: [
    { cdMun: "2600054", nome: "Abreu e Lima (PE)" },
    { cdMun: "2611606", nome: "Recife (PE)" },
  ],
  indicadores: {
    idhm: 0.772,
    educacao: 0.698,
    longevidade: 0.825,
    renda: 0.798,
    gini: 0.68,
    rendaPerCapita: 1144.26,
  },
  serie: [
    { ano: 1991, idhm: 0.576 },
    { ano: 2000, idhm: 0.66 },
    { ano: 2010, idhm: 0.772 },
  ],
  mapa: [
    { cdMun: "2611606", idhm: 0.772 },
    { cdMun: "2600054", idhm: 0.679 },
  ],
};

const renderPanel = (data = PANEL) =>
  render(<IdhmDashboard data={data} catalogHref="/catalog" />);

const lastMap = () => panelMapRenders[panelMapRenders.length - 1];

describe("idhmBigNumbers", () => {
  it("shows the six numbers of the municipality, as in the IDH panel", () => {
    const cells = idhmBigNumbers(PANEL, "Recife (PE)");

    expect(cells.map((cell) => cell.value)).toEqual([
      "0,77",
      "0,70",
      "0,83",
      "0,80",
      "0,68",
      "R$ 1,14 mil",
    ]);

    // Feedback dos painéis (12/2026): sem "/1,00", sem "Censo" e o nome do
    // município só no IDHM.
    expect(cells[0].caption).toBe("Recife (PE)");
    expect(cells.slice(1).every((cell) => cell.caption === undefined)).toBe(
      true,
    );
    expect(cells.every((cell) => cell.unit === undefined)).toBe(true);
  });

  it("leaves the values empty without data", () => {
    const cells = idhmBigNumbers(emptyIdhmPanel(PANEL.filters), "Recife (PE)");

    expect(cells.every((cell) => cell.value === null)).toBe(true);
  });
});

describe("IdhmDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renders every card of the prototype", () => {
    renderPanel();

    expect(
      screen.getByRole("region", { name: IDHM_CARD_TITLES.bigNumbers }),
    ).toBeTruthy();
    expect(screen.getByText(IDHM_CARD_TITLES.serie)).toBeTruthy();
    expect(screen.getAllByText(IDHM_CARD_TITLES.map).length).toBeGreaterThan(0);
    expect(screen.getByText("Índice de Gini")).toBeTruthy();
    expect(screen.getByText("Recife (PE) · 1991, 2000 e 2010")).toBeTruthy();
  });

  it("rounds the column label but colours the band by the raw value", () => {
    const { container } = renderPanel({
      ...PANEL,
      serie: [{ ano: 2010, idhm: 0.698 }],
    });

    expect(screen.getAllByText("0,70").length).toBeGreaterThan(0);
    expect(container.querySelector('svg rect[fill="#FFBE20"]')).not.toBeNull();
    expect(container.querySelector('svg rect[fill="#00BD47"]')).toBeNull();
  });

  it("has the data source line and the catalog button", () => {
    renderPanel();

    expect(
      screen.getByRole("link", { name: "Acessar o catálogo de dados" }),
    ).toHaveAttribute("href", "/catalog");
    expect(
      screen.getByText(
        "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).",
      ),
    ).toBeInTheDocument();
  });

  it("has no area filter", () => {
    renderPanel();

    expect(screen.queryByText("Área de interesse")).toBeNull();
    expect(screen.getAllByText("Município").length).toBeGreaterThan(0);
  });

  it("paints the map with each municipality's IDHM and no state sum", () => {
    renderPanel();

    const props = lastMap();

    expect(props).toMatchObject({
      indicator: "valores",
      ano: 2010,
      variant: "flat",
      flatLegendCounts: true,
      flatCardZoom: true,
    });
    expect(props.values?.get("2600054")).toBe(0.679);
    expect(props.classes?.map((item) => item.label)).toEqual([
      "Muito baixo (< 0,5)",
      "Baixo (≥ 0,5 - < 0,6)",
      "Médio (≥ 0,6 - < 0,7)",
      "Alto (≥ 0,7 - < 0,8)",
      "Muito alto (≥ 0,8)",
    ]);
    expect(props.stateValues?.size).toBe(0);
  });

  it("changes the municipality when the map picks one", () => {
    renderPanel();

    act(() => lastMap().onRecorteChange({ uf: ["PE"], mun: ["2600054"] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("mun=2600054"),
      expect.anything(),
    );
  });

  it("keeps the municipality when the map zooms out to the state", () => {
    renderPanel();

    act(() => lastMap().onRecorteChange({ uf: ["PE"], mun: [] }));

    expect(replace).not.toHaveBeenCalled();
  });

  it("shows the no-data notice and only the map without the index", () => {
    renderPanel({ ...PANEL, indicadores: null });

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(IDHM_CARD_TITLES.serie)).toBeNull();
  });

  it("opens the Veja análise with the IDHM of the municipality", () => {
    renderPanel();

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    const dialog = screen.getByRole("dialog", { name: "Veja análise" });

    expect(dialog.textContent).toContain(
      "O Índice de Desenvolvimento Humano Municipal (IDHM) de Recife (PE) foi de 0,772 em 2010.",
    );
    expect(dialog.textContent).toContain("Recife (PE) · 2010");
  });

  it("keeps the Veja análise without text when there is no IDHM", () => {
    renderPanel({ ...PANEL, indicadores: null });

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain("Não há texto disponível para a combinação de filtros");
  });
});
