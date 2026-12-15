import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { ruaBigNumbers } from "@/components/RuaDashboard/RuaBigNumbers";
import { RuaDashboard } from "@/components/RuaDashboard/RuaDashboard";
import { RUA_CARD_TITLES } from "@/components/RuaDashboard/ruaTexts";
import {
  emptyRuaPanel,
  type RuaPanelData,
} from "@/features/panels/rua/ruaPanel";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/populacao-em-situacao-de-rua",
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

// Nordeste em 2026 no banco (conferido em 30/11/2026), mapa reduzido.
const PANEL: RuaPanelData = {
  filters: { ano: 2026, area: "nordeste" },
  ufs: [{ sigla: "CE", nome: "Ceará" }],
  municipios: [{ cdMun: "2304400", nome: "Fortaleza (CE)" }],
  resumo: { pessoas: 57836, centrosPop: 69 },
  serie: [
    {
      ano: 2022,
      pessoas: 28642,
      familias: 26928,
      familiasBolsaFamilia: 23194,
      criancas: 1561,
      pcd: 515,
      idosos: 224,
    },
    {
      ano: 2023,
      pessoas: 39269,
      familias: 37374,
      familiasBolsaFamilia: 31653,
      criancas: null,
      pcd: 782,
      idosos: 340,
    },
    {
      ano: 2024,
      pessoas: 47648,
      familias: 45875,
      familiasBolsaFamilia: 37977,
      criancas: null,
      pcd: 1367,
      idosos: 529,
    },
    {
      ano: 2025,
      pessoas: 54909,
      familias: 53390,
      familiasBolsaFamilia: 40047,
      criancas: 500,
      pcd: 1879,
      idosos: 631,
    },
    {
      ano: 2026,
      pessoas: 57836,
      familias: 56266,
      familiasBolsaFamilia: 44011,
      criancas: null,
      pcd: 1821,
      idosos: 546,
    },
  ],
  renda: [
    { faixa: "acimaMeioSalario", familias: 4865 },
    { faixa: "baixaRenda", familias: 2135 },
    { faixa: "pobreza", familias: 49266 },
  ],
  ranking: {
    top: [
      { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", pessoas: 11966 },
      { cdMun: "2927408", uf: "BA", nome: "Salvador (BA)", pessoas: 10450 },
      { cdMun: "2611606", uf: "PE", nome: "Recife (PE)", pessoas: 5252 },
      { cdMun: "2704302", uf: "AL", nome: "Maceió (AL)", pessoas: 2669 },
      { cdMun: "2408102", uf: "RN", nome: "Natal (RN)", pessoas: 2225 },
    ],
    total: 57836,
  },
  mapa: [
    { cdMun: "2304400", uf: "CE", nome: "Fortaleza (CE)", pessoas: 11966 },
    { cdMun: "2300101", uf: "CE", nome: "Abaiara (CE)", pessoas: 0 },
  ],
};

const renderPanel = (
  data = PANEL,
  status: { failed?: boolean; loading?: boolean } = {},
) => render(<RuaDashboard data={data} catalogHref="/catalog" {...status} />);

const rankingTable = () =>
  screen.getByRole("table", { name: new RegExp(RUA_CARD_TITLES.ranking) });

describe("ruaBigNumbers", () => {
  it("shows the two numbers of the prototype with the CadÚnico caption", () => {
    const cells = ruaBigNumbers(PANEL);

    expect(cells.map(({ value }) => value)).toEqual(["57,84 mil", "69"]);

    // Feedback dos painéis (12/2026): sem a fonte ("CadÚnico 2026") no card.
    expect(cells[0].caption).toBe("Nordeste");
  });

  // O Centro POP só começa em 07/2023: em 2022 é "sem dado", não zero.
  it("leaves the Centros POP empty when the year has no data", () => {
    const data = {
      ...PANEL,
      filters: { ...PANEL.filters, ano: 2022 },
      resumo: { pessoas: 28642, centrosPop: null },
    };

    expect(ruaBigNumbers(data).map(({ value }) => value)).toEqual([
      "28,64 mil",
      null,
    ]);
  });
});

describe("RuaDashboard", () => {
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(640);
    panelMapRenders.length = 0;
    replace.mockReset();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("renders every card of the prototype", () => {
    renderPanel();

    Object.values(RUA_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });

    // O número de destaque e o total do top 5.
    expect(screen.getAllByText("57,84 mil")).toHaveLength(2);
    expect(screen.getAllByText("Nordeste · 2022 a 2026")).toHaveLength(3);
  });

  it("paints the shared map with the counts and the fixed classes, summing by state", () => {
    renderPanel();

    const props = panelMapRenders[panelMapRenders.length - 1];

    expect(props).toMatchObject({ indicator: "valores", ano: 2026 });
    expect(props.values?.get("2304400")).toBe(11966);
    expect(props.values?.get("2300101")).toBe(0);
    expect(props.classes?.at(-1)?.label).toBe("> 500");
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

  // Crianças só têm 2022 e 2025: os outros anos não ganham marcador.
  it("leaves gaps in the children line for the years without data", () => {
    renderPanel();

    expect(
      screen.getByRole("img", { name: "Crianças · 2022: 1.561" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Crianças · 2025: 500" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: /^Crianças · 2023/ })).toBeNull();
    expect(screen.getAllByRole("img", { name: /^PCDs · / })).toHaveLength(5);
  });

  it("shows the income bands as a donut with the prototype shares", () => {
    renderPanel();

    expect(
      screen.getByRole("img", { name: "Pobreza: 49.266 (87,56%)" }),
    ).toBeInTheDocument();
  });

  it("warns instead of an empty donut when no family has an income band", () => {
    renderPanel({
      ...PANEL,
      renda: PANEL.renda.map((faixa) => ({ ...faixa, familias: 0 })),
    });

    expect(
      screen.getByText(/Não há famílias com faixa de renda/),
    ).toBeInTheDocument();
  });

  it("lists the top 5 with the total of the area in the footer", () => {
    renderPanel();

    const table = rankingTable();
    const rows = within(table).getAllByRole("row");

    expect(rows).toHaveLength(7);
    expect(rows[1]).toHaveTextContent("1ºFortaleza (CE)11,97 mil");
    expect(rows[5]).toHaveTextContent("5ºNatal (RN)2,23 mil");
    expect(rows[6]).toHaveTextContent("Nordeste57,84 mil");
  });

  // O ranking ignora o Município: o subtítulo não nomeia Fortaleza.
  it("names the state, not the municipality, above the ranking", () => {
    renderPanel({
      ...PANEL,
      filters: { ...PANEL.filters, uf: ["CE"], mun: ["2304400"] },
    });

    const card = rankingTable().closest("article") as HTMLElement;

    expect(within(card).getByText("Nordeste · Ceará · 2026")).toBeVisible();
    expect(within(rankingTable()).getAllByRole("row")[6]).toHaveTextContent(
      "Ceará",
    );
  });

  it("shows 'sem dado' for the Centros POP when the year has none", () => {
    renderPanel({ ...PANEL, resumo: { pessoas: 28642, centrosPop: null } });

    expect(screen.getByText("sem dado neste ano")).toBeInTheDocument();
    expect(screen.queryByText("Não foi possível carregar.")).toBeNull();
  });

  it("offers 'Tentar de novo' on every card when the query failed", () => {
    renderPanel(emptyRuaPanel(PANEL.filters), { failed: true });

    // Dois números de destaque e os seis cards (o mapa incluso).
    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }),
    ).toHaveLength(8);
    expect(screen.queryByText(/não há dados para/)).toBeNull();
  });

  it("shows skeletons on every card and no empty notice while loading", () => {
    renderPanel(emptyRuaPanel(PANEL.filters), { loading: true });

    expect(screen.getAllByLabelText("Carregando")).toHaveLength(6);
    expect(screen.queryByText(/não há dados para/)).toBeNull();
    expect(screen.queryByTestId("panel-map")).toBeNull();
  });

  it("opens the Veja análise with the CadÚnico numbers of the year", () => {
    renderPanel();

    act(() => screen.getByRole("button", { name: /Veja análise/ }).click());

    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain(
      "o recorte selecionado (Nordeste) registrou no Cadastro Único um número de pessoas em situação de rua de 57.836",
    );
  });

  it("shows the no-data notice and only the map without people", () => {
    renderPanel({ ...PANEL, resumo: null });

    expect(screen.getByText(/não há dados para/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(RUA_CARD_TITLES.renda)).toBeNull();
  });
});
