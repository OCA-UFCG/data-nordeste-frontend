import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { chooseComboboxOption } from "@/components/Panel/filters/comboboxTestHelpers";
import { AridezDashboard } from "@/components/AridezDashboard/AridezDashboard";
import { aridezBigNumbers } from "@/components/AridezDashboard/AridezBigNumbers";
import { ARIDEZ_CARD_SOURCE } from "@/components/AridezDashboard/aridezTexts";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import {
  emptyAridezPanel,
  type AridezPanelData,
} from "@/features/panels/aridez/aridezPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/aridez",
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

const AREAS = { arido: 0, semiarido: 650, subumido: 0, umido: 350 };

const PANEL: AridezPanelData = {
  filters: { ano: 2021, area: "nordeste" },
  ufs: [{ sigla: "PE", nome: "Pernambuco" }],
  municipios: [{ cdMun: "2611101", nome: "Petrolina (PE)" }],
  areas: AREAS,
  semDados: 0,
  baseAreas: AREAS,
  territorio: null,
  porMunicipio: [
    {
      cdMun: "2611101",
      uf: "PE",
      nome: "Petrolina (PE)",
      areas: AREAS,
      semDados: 0,
    },
  ],
  mapa: [
    {
      cdMun: "2611101",
      uf: "PE",
      nome: "Petrolina (PE)",
      areas: AREAS,
      semDados: 0,
    },
  ],
};

describe("aridezBigNumbers", () => {
  it("shows the ASD in\u00a0km² and in % of the classified area", () => {
    const [km2, pct] = aridezBigNumbers(PANEL);

    expect(km2.value).toBe("650\u00a0km²");
    expect(pct.value).toBe("65%");
    expect(pct.caption).toBe("da área classificada · Nordeste · 2021");
  });

  // Feedback dos painéis (10/12/2026): "as duas primeiras caixas estão sem o i".
  it("explains each number in its info popover", () => {
    const [km2, pct] = aridezBigNumbers(PANEL);
    const { container } = render(
      <>
        {km2.info}
        {pct.info}
      </>,
    );

    expect(container).toHaveTextContent(
      /^Áreas suscetíveis à desertificação \(Km²\) corresponde à extensão territorial/,
    );
    expect(container).toHaveTextContent(
      /Área suscetível à desertificação \(%\) corresponde ao percentual da área territorial classificada/,
    );
  });

  it("leaves the values empty without classified area", () => {
    const cells = aridezBigNumbers(emptyAridezPanel(PANEL.filters));

    expect(cells.map(({ value }) => value)).toEqual([null, null]);
  });
});

describe("AridezDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("draws the shared municipal map with the aridez raster, fed by the whole-area data", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

    const [props] = panelMapRenders;

    expect(screen.getAllByTestId("panel-map")).toHaveLength(1);
    expect(props).toMatchObject({
      indicator: "aridez",
      deepest: "municipio",
      ano: 2021,
      area: "nordeste",
    });
    expect(props.values?.get("2611101")).toBe(65);
    expect(props.classCounts?.get(3)).toBe(1);
  });

  it("sends the map zoom through the same request as the filter bar", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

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

  it("keeps the same map mounted, with no skeleton, when the year changes", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);
    const mounted = screen.getByTestId("panel-map");

    chooseComboboxOption(screen.getByLabelText("Ano"), "2011");

    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining("ano=2011"),
      expect.anything(),
    );
    expect(screen.getByTestId("panel-map")).toBe(mounted);

    // O pedido chega ao mapa na hora (seleção otimista), sem esqueleto.
    expect(panelMapRenders.some(({ ano }) => ano === 2011)).toBe(true);
    expect(screen.queryByLabelText("Carregando")).toBeNull();
  });

  // A fonte fica só na seção "Fonte dos dados" do painel, não em cada card.
  it("shows no source under the charts", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

    expect(screen.queryByText(ARIDEZ_CARD_SOURCE)).toBeNull();
  });

  // Regressão do 2cfd7f6: o `gap-4` virou margens e o `flex-col` saiu junto,
  // mas o `flex` ficou. Em linha, cards, fonte e o botão do catálogo ficavam
  // lado a lado no gamma. O jsdom não calcula layout; a classe decide o eixo.
  it("stacks the cards, the source and the catalog button in a column", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

    const content = screen.getByRole("link", {
      name: "Acessar o catálogo de dados",
    }).parentElement;
    const classes = content?.className.split(/\s+/) ?? [];

    expect(classes.includes("flex") && !classes.includes("flex-col")).toBe(
      false,
    );
  });

  it("shows the panel brand in the desktop filter bar", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

    const inBar = screen
      .getAllByText("Índice de Aridez")
      .filter((node) => !node.closest("button"));

    expect(inBar).toHaveLength(1);
  });

  it("renders the Veja análise button and the municipal breakdown", () => {
    render(<AridezDashboard data={PANEL} catalogHref="/catalog" />);

    expect(screen.getByRole("button", { name: /Veja análise/ })).toBeTruthy();
    const list = screen.getByRole("list", { name: "Municípios" });

    expect(
      within(list).getByLabelText(
        "Petrolina (PE): Semiárido 65,00%, Úmido 35,00%",
      ),
    ).toBeTruthy();
  });

  // Feedback dos painéis (10/12/2026), itens 4, 5 e 8 da aridez.
  it("names the charts as the review asked and lists Sem dados in their legends", () => {
    const petrolina = { ...PANEL.porMunicipio[0], semDados: 50 };

    render(
      <AridezDashboard
        data={{ ...PANEL, semDados: 50, porMunicipio: [petrolina] }}
        catalogHref="/catalog"
      />,
    );

    expect(
      screen.getAllByText("Área por classe de índice de aridez").length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(
        "Percentual da área municipal por classe de índice de aridez",
      ).length,
    ).toBeGreaterThan(0);
    expect(
      screen
        .getAllByLabelText("Classes do índice de aridez")
        .every((legend) => legend.textContent?.includes("Sem dados")),
    ).toBe(true);
    expect(
      screen.getByLabelText(/^Petrolina \(PE\): .*Sem dados 4,76%$/),
    ).toBeTruthy();
  });

  it("shows the no-data notice instead of the cards", () => {
    render(
      <AridezDashboard
        data={{ ...PANEL, areas: null, porMunicipio: [] }}
        catalogHref="/catalog"
      />,
    );

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Municípios" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));
    expect(screen.getByText(/Não há texto disponível/)).toBeTruthy();
  });
});
