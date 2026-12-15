import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NivelInstrucaoDashboard } from "@/components/NivelInstrucaoDashboard/NivelInstrucaoDashboard";
import {
  NIVEL_AREAS_TEXTS,
  NIVEL_ETAPA_TEXTS,
  NIVEL_GERAL_CARD_TITLES,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { chooseComboboxOption } from "@/components/Panel/filters/comboboxTestHelpers";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import type { NivelEtapaData } from "@/features/panels/nivelInstrucao/nivelInstrucaoEtapa";
import type { NivelInstrucaoGeralData } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";
import { NIVEL_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";
import { buildNivelCorIdadeGrid } from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import type { NivelInstrucaoSuperiorData } from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";
import type { NivelInstrucaoTab } from "@/features/panels/nivelInstrucao/nivelInstrucaoTab";

const replace = vi.hoisted(() => vi.fn());

vi.mock("next/navigation", () => ({
  usePathname: () => "/demo/nivel-de-instrucao",
  useRouter: () => ({ push: vi.fn(), replace }),
  useSearchParams: () => new URLSearchParams("visao=superior"),
}));

// O mapa é MapLibre (canvas); o dublê só guarda as props da última montagem.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

const SELECTION = {
  filters: { ano: 2022, area: "nordeste" as const },
  ufs: [{ sigla: "BA", nome: "Bahia" }],
  municipios: [{ cdMun: "2927408", nome: "Salvador (BA)" }],
};

// Nordeste em 2022 no gamma (07/12/2026), os números do Figma, reduzido.
const GERAL: NivelInstrucaoGeralData = {
  ...SELECTION,
  niveis: [
    {
      key: "sem",
      label: "Fundamental incompleto",
      total: 15_410_166,
      pct: 44.63,
    },
    {
      key: "fund",
      label: "Fundamental completo",
      total: 4_415_858,
      pct: 12.79,
    },
    { key: "medio", label: "Médio completo", total: 10_208_364, pct: 29.56 },
    { key: "sup", label: "Superior completo", total: 4_494_747, pct: 13.02 },
  ],
  sexo: [
    {
      sexo: "Homens",
      niveis: {
        sem: 7_896_667,
        fund: 2_125_303,
        medio: 4_534_953,
        sup: 1_652_930,
      },
    },
    {
      sexo: "Mulheres",
      niveis: {
        sem: 7_513_499,
        fund: 2_290_555,
        medio: 5_673_411,
        sup: 2_841_817,
      },
    },
  ],
  porMunicipio: [
    {
      cdMun: "2927408",
      nome: "Salvador (BA)",
      adultos: 1_683_993,
      niveis: { sem: 390_954, fund: 237_240, medio: 694_933, sup: 360_866 },
    },
  ],
};

const SUPERIOR: NivelInstrucaoSuperiorData = {
  ...SELECTION,
  resumo: { adultos: 4_494_747, total: 34_529_135, pct: 13.017 },
  serie: [
    { ano: 2000, adultos: 779_993 },
    { ano: 2010, adultos: 2_040_531 },
    { ano: 2022, adultos: 4_494_747 },
  ],
  mapa: [{ cdMun: "2927408", uf: "BA", nome: "Salvador (BA)", pct: 21.4 }],
  estados: [{ uf: "BA", pct: 12.1 }],
  corIdade: buildNivelCorIdadeGrid([
    { faixa: "30 a 39 anos", cor: "Parda", share: 33.4 },
  ]),
  areas: [{ area: "Educação", total: 869_864 }],
};

const renderPanel = (tab: NivelInstrucaoTab, failed = false) =>
  render(
    <NivelInstrucaoDashboard
      tab={tab}
      failed={failed}
      catalogHref="/catalog"
    />,
  );

const lastMap = () => panelMapRenders[panelMapRenders.length - 1];

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(640);
  panelMapRenders.length = 0;
  replace.mockReset();
});

afterEach(() => vi.unstubAllGlobals());

describe("NivelInstrucaoDashboard · Geral", () => {
  const geral: NivelInstrucaoTab = { visao: "geral", data: GERAL };

  it("renders the three Geral cards inside the tab panel", () => {
    renderPanel(geral);

    Object.values(NIVEL_GERAL_CARD_TITLES).forEach((title) => {
      expect(screen.getAllByText(title).length).toBeGreaterThan(0);
    });
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "aria-labelledby",
      "nivel-instrucao-visao-geral",
    );
  });

  it("has the 'Fonte dos dados' line above the catalog button, as in the Figma", () => {
    renderPanel(geral);

    expect(
      screen.getByRole("link", { name: "Acessar o catálogo de dados" }),
    ).toHaveAttribute("href", "/catalog");
    expect(
      screen.getByText(
        "Fonte dos dados: Instituto Brasileiro de Geografia e Estatística (IBGE).",
      ),
    ).toBeInTheDocument();
  });

  it("keeps Geral out of the URL when a filter changes", () => {
    renderPanel(geral);

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");

    expect(replace).toHaveBeenCalledWith(
      "/demo/nivel-de-instrucao?ano=2010",
      expect.anything(),
    );
  });

  it("shows the no-data notice without adults in the selection", () => {
    renderPanel({ visao: "geral", data: { ...GERAL, niveis: [] } });

    expect(screen.getByText(/não há dados de nível de instrução/)).toBeTruthy();
    expect(screen.queryByText(NIVEL_GERAL_CARD_TITLES.sexo)).toBeNull();
  });

  it("shows Tentar de novo when the query failed", () => {
    renderPanel(geral, true);

    expect(screen.getAllByText("Tentar de novo").length).toBeGreaterThan(0);
  });
});

describe("NivelInstrucaoDashboard · Ensino Superior", () => {
  const superior: NivelInstrucaoTab = { visao: "superior", data: SUPERIOR };

  it("renders the Figma cards with the Nordeste numbers", () => {
    renderPanel(superior);

    expect(
      screen.getAllByText(NIVEL_ETAPA_TEXTS.sup.serie).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(NIVEL_AREAS_TEXTS.title).length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText("4.494.747")).toBeInTheDocument();
    expect(screen.getByTestId("panel-map")).toBeInTheDocument();
  });

  // IMPORTANT: sem o `visao` na URL dos filtros, trocar o Ano ou dar zoom no
  // mapa voltava para a aba Geral.
  it("keeps ?visao=superior when the year or the map changes the filters", () => {
    renderPanel(superior);

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");
    expect(replace).toHaveBeenLastCalledWith(
      "/demo/nivel-de-instrucao?ano=2010&visao=superior",
      expect.anything(),
    );

    act(() => lastMap().onRecorteChange({ uf: ["BA"], mun: [] }));
    expect(replace).toHaveBeenLastCalledWith(
      expect.stringMatching(/uf=BA.*visao=superior/),
      expect.anything(),
    );
  });

  it("opens the Veja análise with the census comparison", () => {
    renderPanel(superior);

    fireEvent.click(screen.getByRole("button", { name: /Veja análise/ }));

    expect(
      screen.getByRole("dialog", { name: "Veja análise" }).textContent,
    ).toContain("Comparativo censitário");
  });

  it("without adults shows the notice and only the map; reset keeps the tab", () => {
    renderPanel({
      visao: "superior",
      data: {
        ...SUPERIOR,
        filters: { ...SUPERIOR.filters, ano: 2000 },
        resumo: null,
      },
    });

    expect(screen.getByText(/não há dados de nível de instrução/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();
    expect(screen.queryByText(NIVEL_AREAS_TEXTS.title)).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Ver Nordeste · 2022" }),
    );
    expect(replace).toHaveBeenLastCalledWith(
      "/demo/nivel-de-instrucao?visao=superior",
      expect.anything(),
    );
  });
});

describe("NivelInstrucaoDashboard · etapas do meio", () => {
  // Nordeste em 2022 no gamma (07/12/2026): os números do Figma da aba Médio.
  const MEDIO: NivelEtapaData = {
    ...SELECTION,
    mapa: SUPERIOR.mapa,
    estados: SUPERIOR.estados,
    corIdade: SUPERIOR.corIdade,
    resumo: { adultos: 10_208_364, total: 34_529_135, pct: 29.56 },
    serie: [
      { ano: 2000, adultos: 2_900_000 },
      { ano: 2010, adultos: 6_300_000 },
      { ano: 2022, adultos: 10_208_364 },
    ],
  };
  const medio: NivelInstrucaoTab = { visao: "medio", data: MEDIO };

  it("renders the Médio cards with the Nordeste numbers and no areas card", () => {
    renderPanel(medio);

    expect(screen.getByText("10.208.364")).toBeInTheDocument();
    expect(screen.getByText("29,6%")).toBeInTheDocument();
    expect(
      screen.getAllByText(NIVEL_ETAPA_TEXTS.medio.serie).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(NIVEL_AREAS_TEXTS.title)).toBeNull();
    expect(lastMap().valueLabel).toBe("Adultos com ensino médio completo");
    expect(screen.getByRole("tabpanel")).toHaveAttribute(
      "aria-labelledby",
      "nivel-instrucao-visao-medio",
    );
  });

  it("keeps ?visao=medio when a filter changes", () => {
    renderPanel(medio);

    chooseComboboxOption(screen.getByLabelText("Ano"), "2010");
    expect(replace).toHaveBeenLastCalledWith(
      "/demo/nivel-de-instrucao?ano=2010&visao=medio",
      expect.anything(),
    );
  });

  it("without adults shows the notice and only the map; reset keeps ?visao=medio", () => {
    renderPanel({
      visao: "medio",
      data: {
        ...MEDIO,
        filters: { ...MEDIO.filters, ano: 2000 },
        resumo: null,
      },
    });

    expect(screen.getByText(/não há dados de nível de instrução/)).toBeTruthy();
    expect(screen.getByTestId("panel-map")).toBeTruthy();

    fireEvent.click(
      screen.getByRole("button", { name: "Ver Nordeste · 2022" }),
    );
    expect(replace).toHaveBeenLastCalledWith(
      "/demo/nivel-de-instrucao?visao=medio",
      expect.anything(),
    );
  });

  it("titles Sem Instrução with the full level name", () => {
    renderPanel({ visao: "sem", data: MEDIO });

    expect(
      screen.getAllByText(
        "Percentual de adultos sem instrução ou fundamental incompleto",
      ).length,
    ).toBeGreaterThan(0);
    expect(lastMap().classes).toEqual(NIVEL_MAP_CLASSES.sem);
  });
});
