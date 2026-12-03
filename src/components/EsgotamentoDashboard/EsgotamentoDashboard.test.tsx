import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { EsgotamentoDashboard } from "@/components/EsgotamentoDashboard/EsgotamentoDashboard";
import {
  ESGOTAMENTO_CARD_TITLES,
  ESGOTAMENTO_NOTA_2000,
  ESGOTAMENTO_VEJA_ANALISE_EMPTY,
} from "@/components/EsgotamentoDashboard/esgotamentoTexts";
import { ESGOTAMENTO_MAP_CLASSES } from "@/features/panels/esgotamento/esgotamentoClasses";
import type { EsgotamentoPanelData } from "@/features/panels/esgotamento/esgotamentoPanel";

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/esgotamento-sanitario",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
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

// Nordeste 2022 no gamma (01/12/2026), reduzido.
const PANEL: EsgotamentoPanelData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2304400", nome: "Fortaleza (CE)" }],
  resumo: {
    total: 18794816,
    rede: 7553855,
    septica: 3632237,
    rudimentar: 6267753,
    vala: 437956,
    rio: 320821,
    outra: 296805,
    semBanheiro: 285389,
  },
  serie: [
    { ano: 2000, redePct: 25.63 },
    { ano: 2022, redePct: 40.19 },
  ],
  mapa: [
    { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", redePct: 67.83 },
  ],
  estados: [{ uf: "CE", redePct: 38.25 }],
  ranking: [{ nome: "Buriti (MA)", semBanheiroPct: 39.73 }],
};

const renderPanel = (data: EsgotamentoPanelData = PANEL, failed = false) =>
  render(
    <EsgotamentoDashboard data={data} failed={failed} catalogHref="/catalog" />,
  );

const lastMapProps = () => panelMapRenders[panelMapRenders.length - 1];

describe("EsgotamentoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renders the cards of the Figma", () => {
    renderPanel();

    Object.values(ESGOTAMENTO_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(
      screen.getByText("Domicílios sem banheiro e/ou sanitário"),
    ).toBeInTheDocument();
  });

  it("paints the map with the municipal share and the state share", () => {
    renderPanel();

    expect(lastMapProps()).toMatchObject({ indicator: "valores", ano: 2022 });
    expect(lastMapProps().values?.get("2304400")).toBe(67.83);
    expect(lastMapProps().stateValues?.get("CE")).toBe(38.25);
    expect(lastMapProps().classes).toEqual(ESGOTAMENTO_MAP_CLASSES);
  });

  it("shows the error with retry when the query failed", () => {
    renderPanel(PANEL, true);

    expect(screen.getAllByText("Tentar de novo").length).toBeGreaterThan(0);
  });

  it("warns when there is no data and keeps the map", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.getByText(/não há dados para/)).toBeInTheDocument();
    expect(screen.getByTestId("panel-map")).toBeInTheDocument();
    expect(screen.queryByText(ESGOTAMENTO_CARD_TITLES.tipos)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));
    expect(screen.getByText(ESGOTAMENTO_VEJA_ANALISE_EMPTY)).toBeTruthy();
  });

  it("opens Veja análise with the in-preparation message", () => {
    renderPanel();

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByText(ESGOTAMENTO_VEJA_ANALISE_EMPTY),
    ).toBeInTheDocument();
  });

  it("paints the Veja análise button with the panel tone", () => {
    renderPanel();

    const button = screen.getByRole("button", { name: /Veja análise/ });

    expect(button.closest('[style*="--proto-accent-strong"]')).not.toBeNull();
  });

  it("leaves the municipality out of the ranking subtitle", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, uf: ["CE"], mun: ["2304400"] },
    });

    expect(
      screen.getByText("Municípios · Nordeste · Ceará · 2022"),
    ).toBeInTheDocument();
  });

  it("shows the 2000 note in 2000", () => {
    renderPanel({ ...PANEL, filters: { ...PANEL.filters, ano: 2000 } });

    expect(screen.getByText(ESGOTAMENTO_NOTA_2000)).toBeInTheDocument();
  });
});
