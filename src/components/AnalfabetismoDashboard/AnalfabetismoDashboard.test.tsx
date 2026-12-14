import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analfabetismoBigNumber } from "@/components/AnalfabetismoDashboard/AnalfabetismoBigNumber";
import { AnalfabetismoDashboard } from "@/components/AnalfabetismoDashboard/AnalfabetismoDashboard";
import {
  ANALFABETISMO_CARD_INFO,
  ANALFABETISMO_CARD_TITLES,
} from "@/components/AnalfabetismoDashboard/analfabetismoTexts";
import { chooseComboboxOption } from "@/components/Panel/filters/comboboxTestHelpers";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { buildCorIdadeGrid } from "@/features/panels/analfabetismo/analfabetismoGroups";
import {
  emptyAnalfabetismoPanel,
  type AnalfabetismoPanelData,
} from "@/features/panels/analfabetismo/analfabetismoPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/analfabetismo",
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

// Nordeste em 2022 no gamma (30/11/2026), reduzido.
const PANEL: AnalfabetismoPanelData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  municipios: [{ cdMun: "2611606", nome: "Recife (PE)" }],
  mediaNacional: 7,
  resumo: {
    naoAlfabetizadas: 6_123_753,
    alfabetizadas: 36_981_004,
    total: 43_104_757,
    taxa: 14.21,
  },
  serie: [
    { ano: 2000, naoAlfabetizadas: 7_895_342, total: 31_772_107 },
    { ano: 2022, naoAlfabetizadas: 6_123_753, total: 43_104_757 },
  ],
  porte: [
    { porte: "Mais de 500 mil", taxa: 5.56 },
    { porte: "2 mil a 5 mil", taxa: 22.63 },
  ],
  corIdade: buildCorIdadeGrid([
    { faixa: "60 anos ou mais", cor: "Parda", taxa: 38.3 },
  ]),
  mapa: [{ cdMun: "2611606", uf: "PE", nome: "Recife (PE)", taxa: 4.1 }],
  estados: [{ uf: "PE", taxa: 11.5 }],
};

const renderPanel = (data = PANEL) =>
  render(<AnalfabetismoDashboard data={data} catalogHref="/catalog" />);

describe("analfabetismoBigNumber", () => {
  it("shows the people aged 15 or more who cannot read or write", () => {
    const cell = analfabetismoBigNumber(PANEL);

    expect(cell.value).toBe("6.123.753");
    expect(cell.caption).toBe("Nordeste · 2022");
  });

  it("carries the info text so the big number gets its ⓘ button", () => {
    expect(analfabetismoBigNumber(PANEL).info).toBe(
      ANALFABETISMO_CARD_INFO.bigNumber,
    );
  });

  it("leaves the value empty when nobody is in the selection", () => {
    expect(
      analfabetismoBigNumber(emptyAnalfabetismoPanel(PANEL.filters)).value,
    ).toBeNull();
  });
});

describe("AnalfabetismoDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("paints the shared map with the panel rates and the national-average classes", () => {
    renderPanel();

    const props = panelMapRenders[panelMapRenders.length - 1];

    expect(props).toMatchObject({
      indicator: "valores",
      deepest: "municipio",
      ano: 2022,
      area: "nordeste",
    });
    expect(props.values?.get("2611606")).toBe(4.1);
    expect(props.stateValues?.get("PE")).toBe(11.5);
    expect(props.classes?.[0].label).toBe("≤ Média Nacional");
    expect(
      screen.getByText(
        "No ano de 2022, a taxa de analfabetismo média nacional foi de 7%.",
      ),
    ).toBeInTheDocument();
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    renderPanel();

    act(() =>
      panelMapRenders[panelMapRenders.length - 1].onRecorteChange({
        uf: ["PE"],
        mun: [],
      }),
    );

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("uf=PE"),
      expect.anything(),
    );
  });

  it("offers only the census years", () => {
    renderPanel();

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("ano=2010"),
      expect.anything(),
    );
  });

  it("renders every card of the prototype", () => {
    renderPanel();

    Object.values(ANALFABETISMO_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(
      screen.getByText("Taxa média nacional de analfabetismo: 7%"),
    ).toBeInTheDocument();
    expect(screen.getByText("85,8%")).toBeInTheDocument();
  });

  it("opens the Veja análise with the data team's text", () => {
    renderPanel();

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain(
      "O número de pessoas alfabetizadas foi de 36.981.004, e o de não alfabetizadas, de 6.123.753.",
    );
  });

  it("shows the no-data notice and only the map without anyone in the selection", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(ANALFABETISMO_CARD_TITLES.porte)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));
    expect(screen.getByText(/Não há texto disponível/)).toBeTruthy();
  });
});
