import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { quilombolaBigNumbers } from "@/components/QuilombolaDashboard/QuilombolaBigNumber";
import { QuilombolaDashboard } from "@/components/QuilombolaDashboard/QuilombolaDashboard";
import { QUILOMBOLA_CARD_TITLES } from "@/components/QuilombolaDashboard/quilombolaTexts";
import {
  emptyQuilombolaPanel,
  type QuilombolaPanelData,
} from "@/features/panels/quilombola/quilombolaPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/populacao-quilombola",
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

const ALCANTARA = {
  cdMun: "2100204",
  uf: "MA",
  nome: "Alcântara (MA)",
  populacao: 15608,
  percentual: 84.52,
};

const SALVADOR = {
  cdMun: "2927408",
  uf: "BA",
  nome: "Salvador (BA)",
  populacao: 15897,
  percentual: 0.66,
};

// Nordeste em 2022 no gamma (01/12/2026), reduzido.
const PANEL: QuilombolaPanelData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "MA", nome: "Maranhão" }],
  municipios: [{ cdMun: "2100204", nome: "Alcântara (MA)" }],
  resumo: {
    populacao: 906337,
    populacaoGeral: 54658515,
    mulheres: 454553,
    homens: 451784,
    emTerritorio: 89395,
    foraTerritorio: 805709,
  },
  piramide: [
    { faixa: "0 a 9 anos", mulheres: 68021, homens: 70651 },
    { faixa: "30 a 39 anos", mulheres: 69570, homens: 65898 },
  ],
  ranking: [SALVADOR, ALCANTARA],
  mapa: [ALCANTARA, { ...SALVADOR, cdMun: "2100055", percentual: 0 }],
  estados: [{ uf: "MA", percentual: 3.97 }],
};

const renderPanel = (data = PANEL) =>
  render(<QuilombolaDashboard data={data} catalogHref="/catalog" />);

const lastMap = () => panelMapRenders[panelMapRenders.length - 1];

describe("quilombolaBigNumbers", () => {
  it("shows the quilombola population of the selection", () => {
    const [cell] = quilombolaBigNumbers(PANEL);

    expect(cell.value).toBe("906.337");
    expect(cell.caption).toBe("Nordeste · 2022");
  });

  it("leaves the value empty without quilombola people", () => {
    const [cell] = quilombolaBigNumbers(emptyQuilombolaPanel(PANEL.filters));

    expect(cell.value).toBeNull();
  });
});

describe("QuilombolaDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("paints the map with each municipality's share and the state ratio", () => {
    renderPanel();

    const props = lastMap();

    expect(props).toMatchObject({ indicator: "valores", ano: 2022 });
    expect(props.values?.get("2100204")).toBe(84.52);
    expect(props.values?.get("2100055")).toBe(0);
    expect(props.classes?.[0].label).toBe("Sem registro");
    expect(props.stateValues?.get("MA")).toBe(3.97);
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    renderPanel();

    act(() => lastMap().onRecorteChange({ uf: ["MA"], mun: [] }));

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=MA"),
      expect.anything(),
    );
  });

  it("renders every card of the prototype", () => {
    renderPanel();

    Object.values(QUILOMBOLA_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(screen.getByText("População por sexo")).toBeInTheDocument();
    expect(
      screen.getByText("População por faixa etária e sexo"),
    ).toBeInTheDocument();
  });

  it("ranks by people in one card and by share in the other", () => {
    renderPanel();

    expect(screen.getByText("15.897")).toBeInTheDocument();
    expect(screen.getByText("84,52%")).toBeInTheDocument();
  });

  it("keeps other municipalities in the scrollable population ranking", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, mun: [ALCANTARA.cdMun] },
      ranking: [ALCANTARA],
    });
    expect(
      screen.getByRole("region", { name: /Ranking municipal em Nordeste/ }),
    ).toHaveTextContent("15.897");
  });
  it("shows counts and shares on keyboard focus in the sex chart", () => {
    renderPanel();
    fireEvent.focus(screen.getByRole("img", { name: /^Homem: 451.784/ }));
    expect(screen.getByRole("tooltip")).toHaveTextContent("451.784 (49,8%)");
  });
  it("puts the people living in a quilombola territory in the donut", () => {
    renderPanel();

    expect(screen.getByText("89.395")).toBeInTheDocument();
    expect(screen.getByText("Em território (9,99%)")).toBeInTheDocument();
  });

  it("opens the Veja análise with the text from the database numbers", () => {
    renderPanel();

    act(() => screen.getByRole("button", { name: /Veja análise/ }).click());

    const dialog = screen.getByRole("dialog", { name: "Veja análise" });

    expect(dialog.textContent).toContain(
      "a população quilombola do recorte selecionado (Nordeste) foi de 906.337",
    );
  });

  it("shows the no-data notice and only the map without quilombola people", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(QUILOMBOLA_CARD_TITLES.territorio)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));
    expect(screen.getByText(/Não há texto disponível/)).toBeTruthy();
  });
});
