import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { lixoBigNumbers } from "@/components/LixoDashboard/LixoBigNumbers";
import { LixoDashboard } from "@/components/LixoDashboard/LixoDashboard";
import { LIXO_CARD_TITLES } from "@/components/LixoDashboard/lixoTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyLixoPanel,
  toLixoContagem,
  type LixoPanelData,
} from "@/features/panels/lixo/lixoPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/destino-do-lixo",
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

const FORTALEZA = {
  code: "2304400",
  name: "Fortaleza (CE)",
  ...toLixoContagem({
    total: 860_139,
    coletado: 818_051,
    cacamba: 38_783,
    queimado: 238,
    enterrado: 32,
    jogado: 2_391,
    outro: 644,
  }),
};

// Nordeste em 2022 no gamma (01/12/2026), reduzido.
const PANEL: LixoPanelData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2304400", nome: "Fortaleza (CE)" }],
  totais: toLixoContagem({
    total: 18_794_816,
    coletado: 14_023_339,
    cacamba: 1_632_191,
    queimado: 2_748_740,
    enterrado: 52_366,
    jogado: 279_630,
    outro: 58_550,
  }),
  serie: [
    { ano: 2010, total: 14_922_901, coleta: 11_188_404, percentual: 75 },
    { ano: 2022, total: 18_794_816, coleta: 15_655_530, percentual: 83.3 },
  ],
  porMunicipio: [FORTALEZA],
  mapa: [
    { code: "2304400", name: "Fortaleza", uf: "CE", percentual: 99.6 },
    { code: "2300101", name: "Abaiara", uf: "CE", percentual: 50.9 },
  ],
  estados: [{ sigla: "CE", nome: "Ceará", percentual: 88.4 }],
};

const renderPanel = (data = PANEL) =>
  render(<LixoDashboard data={data} catalogHref="/catalog" />);

const lastMap = () => panelMapRenders[panelMapRenders.length - 1];

describe("lixoBigNumbers", () => {
  it("mostra o coletado no domicílio e o descarte em área pública", () => {
    const [coletado, jogado] = lixoBigNumbers(PANEL, "Nordeste");

    expect(coletado.value).toBe("74,6%");
    expect(jogado.value).toBe("1,5%");
    expect(coletado.caption).toBe("Nordeste · 2022");
  });

  it("sem domicílios, fica sem valor", () => {
    const [coletado] = lixoBigNumbers(
      emptyLixoPanel(PANEL.filters),
      "Nordeste",
    );

    expect(coletado.value).toBeNull();
  });
});

describe("LixoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("mostra todos os cards do Figma", () => {
    renderPanel();

    Object.values(LIXO_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
  });

  it("pinta o mapa com o percentual com coleta e a razão do estado", () => {
    renderPanel();

    const props = lastMap();

    expect(props).toMatchObject({ indicator: "valores", ano: 2022 });
    expect(props.values?.get("2300101")).toBe(50.9);
    expect(props.stateValues?.get("CE")).toBe(88.4);
    expect(props.classes?.[4].label).toBe("Mais de 75%");
  });

  it("manda o zoom do mapa pelo mesmo pedido da barra de filtros", () => {
    renderPanel();

    act(() => lastMap().onRecorteChange({ uf: ["CE"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=CE"),
      expect.anything(),
    );
  });

  it("põe o total no furo da rosca e o % de cada destino na legenda", () => {
    renderPanel();

    expect(screen.getByText("18,8 Mi")).toBeInTheDocument();
    expect(screen.getByText("14,6%")).toBeInTheDocument();
  });

  it("lista cada município com a divisão pelos destinos", () => {
    renderPanel();

    expect(
      screen.getByLabelText(/^Fortaleza \(CE\): Coletado no domicílio/),
    ).toBeInTheDocument();
  });

  it("sem domicílios, mostra o aviso e só o mapa", () => {
    renderPanel({ ...PANEL, totais: toLixoContagem() });

    expect(screen.getByText(/não há dados de destino do lixo/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(LIXO_CARD_TITLES.destinos)).toBeNull();
  });
});
