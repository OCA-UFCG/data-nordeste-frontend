import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chooseComboboxOption } from "@/components/Panel/filters/comboboxTestHelpers";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { saudeBigNumbers } from "@/components/SaudeDashboard/SaudeBigNumbers";
import { SaudeDashboard } from "@/components/SaudeDashboard/SaudeDashboard";
import { SAUDE_CARD_TITLES } from "@/components/SaudeDashboard/saudeTexts";
import {
  emptySaudePanel,
  type SaudePanelData,
} from "@/features/panels/saude/saudePanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/estabelecimentos-de-saude",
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

// Nordeste em 2025 no gamma (30/11/2026), reduzido.
const PANEL: SaudePanelData = {
  filters: { ano: 2025, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2304400", nome: "Fortaleza (CE)" }],
  resumo: { total: 90966, hospitais: 2332, ubs: 16878, postos: 3130 },
  serie: [
    { ano: 2010, total: 46687 },
    { ano: 2025, total: 90966 },
  ],
  tipos: [
    { tipo: "Consultório Isolado", total: 23058 },
    {
      tipo: "Central de Notificação, Captação e Distribuição de Órgãos Estadual",
      total: 33,
    },
  ],
  categorias: [
    { categoria: "Consultório isolado", total: 23058 },
    { categoria: "Clínica/ Centro de especialidade", total: 20711 },
  ],
  mapa: [{ cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", total: 7162 }],
};

const renderPanel = (data = PANEL) =>
  render(<SaudeDashboard data={data} catalogHref="/catalog" />);

describe("saudeBigNumbers", () => {
  it("shows the four numbers of the prototype", () => {
    expect(saudeBigNumbers(PANEL).map(({ value }) => value)).toEqual([
      "90.966",
      "2.332",
      "16.878",
      "3.130",
    ]);
    expect(saudeBigNumbers(PANEL)[0].caption).toBe("Nordeste · 2025");
  });

  it("leaves the values empty without establishments", () => {
    const cells = saudeBigNumbers(emptySaudePanel(PANEL.filters));

    expect(cells.every(({ value }) => value === null)).toBe(true);
  });
});

describe("SaudeDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("paints the shared map with the counts and the fixed classes, summing by state", () => {
    renderPanel();

    const props = panelMapRenders[panelMapRenders.length - 1];

    expect(props).toMatchObject({ indicator: "valores", ano: 2025 });
    expect(props.values?.get("2304400")).toBe(7162);
    expect(props.classes?.at(-1)?.label).toBe("Mais de 3.000");
    expect(props.stateValues).toBeUndefined();
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    renderPanel();

    act(() =>
      panelMapRenders[panelMapRenders.length - 1].onRecorteChange({
        uf: ["CE"],
        mun: [],
      }),
    );

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=CE"),
      expect.anything(),
    );
  });

  it("offers only the CNES years", () => {
    renderPanel();

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("ano=2010"),
      expect.anything(),
    );
  });

  it("renders every card of the prototype, with long type names cut", () => {
    renderPanel();

    Object.values(SAUDE_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(screen.getByText("Consultório Isolado")).toBeInTheDocument();
    expect(screen.getByText(/^Central de Notificação.*…$/)).toBeInTheDocument();
  });

  it("opens the Veja análise with the text from the database numbers", () => {
    renderPanel();

    act(() => screen.getByRole("button", { name: /Veja análise/ }).click());

    const dialog = screen.getByRole("dialog", { name: "Veja análise" });

    expect(dialog.textContent).toContain(
      "cadastrados no CNES no recorte selecionado (Nordeste) foi de 90.966",
    );
  });

  it("shows the no-data notice and only the map without establishments", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.queryByRole("button", { name: /Veja análise/ })).toBeNull();

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(SAUDE_CARD_TITLES.tipos)).toBeNull();
  });
});
