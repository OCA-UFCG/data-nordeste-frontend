import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { IdhDashboard } from "@/components/IdhDashboard/IdhDashboard";
import { idhPanelFixture } from "@/components/IdhDashboard/idhTestFixtures";
import { IDH_CARD_SOURCE } from "@/components/IdhDashboard/idhTheme";
import {
  emptyIdhPanel,
  parseIdhFilters,
  type IdhFilters,
} from "@/features/panels/idh/idhPanel";
import { NO_IDH_YEARS } from "@/features/panels/idh/idhYearRange";
import {
  chooseComboboxOption,
  comboboxOptions,
} from "@/components/Panel/filters/comboboxTestHelpers";
import { stubPanelBrowserApis } from "@/components/ProtoPanel/protoBrowserFakes";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";

// O mapa é MapLibre (canvas); o dublê só guarda as props de cada montagem.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

// Navegação do painel controlada pelo teste: guarda os filtros pedidos e deixa
// o teste decidir quando a resposta do servidor está pendente.
class PanelNavigationFake {
  isPending = false;

  readonly requested: IdhFilters[] = [];

  applyFilters = (filters: IdhFilters) => {
    this.requested.push(filters);
  };

  get lastRequest() {
    return this.requested.at(-1);
  }
}

const navigation = vi.hoisted(() => ({
  current: null as unknown as PanelNavigationFake,
}));

vi.mock("@/components/Panel/filters/useTerritorialNavigation", () => ({
  usePanelNavigation: () => ({
    isPending: navigation.current.isPending,
    pathname: "/demo/idh",
    applyFilters: navigation.current.applyFilters,
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: () => {} }),
  usePathname: () => "/demo/idh",
}));

const GERAL: IdhFilters = { ano: 2021, visao: "geral" };

const dashboard = (filters: IdhFilters) => (
  <IdhDashboard data={idhPanelFixture(filters)} catalogHref="/catalog" />
);

// `hidden`: com a folha aberta, o Radix esconde o resto da página dos leitores
// de tela, e a aba só é encontrada incluindo os elementos ocultos.
const tab = (name: string) =>
  screen.getAllByRole("tab", { name, hidden: true })[0];

const cardBody = (title: RegExp) =>
  screen.getByRole("heading", { name: title }).closest("article")?.children[1];

// O ranking é o que escolhe estado por clique: o mapa filtra pelo zoom.
const rankingState = (name: string) =>
  screen.getByRole("button", { name: new RegExp(`^${name}:`) });

describe("IdhDashboard", () => {
  beforeEach(() => {
    panelMapRenders.length = 0;
    stubPanelBrowserApis();
    navigation.current = new PanelNavigationFake();
  });

  // Regressão (revisão da PR #397): uma `key` com a visão remontava o painel
  // quando o servidor devolvia a aba trocada por replaceState, e a folha de
  // filtros do celular fechava sozinha.
  it("keeps the panel mounted when the server confirms the open tab", () => {
    const { rerender } = render(dashboard(GERAL));

    fireEvent.click(tab("Visão por sexo"));
    fireEvent.click(screen.getByRole("button", { name: /^Filtros$/ }));
    rerender(dashboard({ ...GERAL, uf: "PE", visao: "sexo" }));

    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeVisible();
    expect(tab("Visão por sexo")).toHaveAttribute("aria-selected", "true");
  });

  it("renders a single tab list, above the filter bar", () => {
    render(dashboard(GERAL));

    const [tabList] = screen.getAllByRole("tablist");
    const clear = screen.getByRole("button", { name: "Limpar filtros" });

    expect(screen.getAllByRole("tablist")).toHaveLength(1);
    expect(
      tabList.compareDocumentPosition(clear) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("follows the view when a link changes it on the server", () => {
    const { rerender } = render(dashboard(GERAL));

    rerender(dashboard({ ...GERAL, visao: "cor" }));

    expect(tab("Visão por cor ou raça")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("shows the skeleton only on the cards whose data the pending state changes", () => {
    const { rerender } = render(dashboard(GERAL));

    fireEvent.click(rankingState("Pernambuco"));
    navigation.current.isPending = true;
    rerender(dashboard(GERAL));

    expect(cardBody(/^Dinâmica anual/)).toHaveAttribute("aria-busy", "true");
    expect(cardBody(/^IDH$/)).toHaveAttribute("aria-busy", "false");
    expect(cardBody(/^Ranking estadual do IDH/)).toHaveAttribute(
      "aria-busy",
      "false",
    );
    expect(rankingState("Pernambuco")).toHaveAttribute("aria-pressed", "true");
  });

  // Regressão (revisão de 25/11/2026): sem média dos estados, o segundo
  // clique no estado o mantém em vez de voltar para "Todos".
  it("keeps the state on a second click, since there is no average to go back to", () => {
    const { rerender } = render(dashboard(GERAL));

    fireEvent.click(rankingState("Pernambuco"));
    navigation.current.isPending = true;
    rerender(dashboard(GERAL));
    fireEvent.click(rankingState("Pernambuco"));

    expect(navigation.current.lastRequest).toEqual({ ...GERAL, uf: "PE" });
  });

  it("offers only states in the Estado filter, with no 'Todos'", () => {
    render(dashboard({ ...GERAL, uf: "CE" }));

    const [estado] = screen.getAllByLabelText("Estado");

    expect(estado).toHaveTextContent("Ceará");
    expect(comboboxOptions(estado, "Estado")).not.toContain("Todos");
  });

  it("starts the next filter from the pending one, not the loaded one", () => {
    const { rerender } = render(dashboard(GERAL));

    fireEvent.click(rankingState("Pernambuco"));
    navigation.current.isPending = true;
    rerender(dashboard(GERAL));
    chooseComboboxOption(screen.getAllByLabelText("Ano")[0], "2020");

    expect(navigation.current.lastRequest).toEqual({
      ano: 2020,
      uf: "PE",
      visao: "geral",
    });
  });

  it("requests the zoomed state through the filter bar path, keeping the open view", () => {
    render(dashboard({ ...GERAL, ano: 2020 }));

    act(() => panelMapRenders.at(-1)?.onRecorteChange({ uf: ["PE"], mun: [] }));

    expect(navigation.current.lastRequest).toEqual({
      ano: 2020,
      uf: "PE",
      visao: "geral",
    });
  });

  it("offers the years of the database range", () => {
    const data = {
      ...idhPanelFixture({ ...GERAL, ano: 2023 }),
      yearRange: { first: 2018, last: 2023 },
    };

    render(<IdhDashboard data={data} catalogHref="/catalog" />);
    const years = comboboxOptions(screen.getAllByLabelText("Ano")[0], "Ano");

    expect(years).toEqual(["2018", "2019", "2020", "2021", "2022", "2023"]);
  });

  it("opens the Veja análise with the text of the chosen state", () => {
    render(dashboard({ ...GERAL, uf: "PE" }));

    act(() => screen.getByRole("button", { name: /Veja análise/ }).click());

    const dialog = screen.getByRole("dialog", { name: "Veja análise" });

    expect(dialog.textContent).toContain(
      "Pernambuco registrou, em 2021, Índice de Desenvolvimento Humano (IDH) de 0,710.",
    );
  });

  // Regressão (revisão de 25/11/2026): a escala da renda leva "R$" no 0 e no
  // máximo, como o valor da barra; o IDH segue sem unidade.
  it("shows R$ on both limits of the monetary scales", () => {
    const groups = (label: string, renda: number) => ({
      label,
      serie: [
        {
          ano: 2021,
          idh: 0.7,
          gini: 0.5,
          rendaPerCapita: renda,
          rendimento: renda * 2,
        },
      ],
    });
    const data = {
      ...idhPanelFixture({ ...GERAL, uf: "PE", visao: "sexo" }),
      sexo: [groups("Homens", 900), groups("Mulheres", 500)],
    };
    render(<IdhDashboard data={data} catalogHref="/catalog" />);

    // Renda per capita e rendimento dos ocupados: as duas escalas em reais.
    expect(screen.getAllByText("R$ 0,00").length).toBeGreaterThan(0);
    expect(screen.queryByText("0")).toBeNull();
  });

  // A fonte fica só na seção "Fonte dos dados" do painel, não em cada card.
  it("shows no source under the charts", () => {
    render(dashboard(GERAL));

    expect(screen.queryByText(IDH_CARD_SOURCE)).toBeNull();
  });

  // Revisão do painel (25/11/2026): os cards não terminam mais em
  // "Atualizado em"; a data do Contentful fica só no cartaz do mapa.
  it("leaves the Contentful date out of the card footers", () => {
    render(
      <IdhDashboard
        data={idhPanelFixture(GERAL)}
        catalogHref="/catalog"
        updatedAt="10/2026"
      />,
    );

    expect(screen.queryByText(/Atualizado em/)).toBeNull();
  });

  it("titles the yearly series card as Dinâmica, not Evolução", () => {
    render(dashboard(GERAL));

    expect(
      screen.getByRole("heading", { name: /^Dinâmica anual do IDH/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Evolução anual/)).toBeNull();
  });

  // Regressão (revisão da PR #411): sem o intervalo de anos, o resumo do
  // celular e os subtítulos mostravam o ano 0 ("Nordeste · 0").
  it("shows no year when the years query failed", () => {
    const filters = parseIdhFilters({}, NO_IDH_YEARS);

    render(
      <IdhDashboard
        data={emptyIdhPanel(filters, NO_IDH_YEARS)}
        failed
        catalogHref="/catalog"
      />,
    );
    fireEvent.click(tab("Visão por sexo"));

    expect(document.body.textContent).not.toMatch(/[·,]\s*0(?!\d)/);
    expect(
      screen.queryAllByRole("option", { name: "0", hidden: true }),
    ).toEqual([]);
  });
});
