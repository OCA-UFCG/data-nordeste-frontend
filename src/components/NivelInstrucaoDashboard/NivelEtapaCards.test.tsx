import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  NivelAreasCard,
  nivelAreasRows,
} from "@/components/NivelInstrucaoDashboard/NivelAreasCard";
import {
  NivelCorIdadeCard,
  nivelCorIdadeGroups,
} from "@/components/NivelInstrucaoDashboard/NivelCorIdadeCard";
import {
  NivelEtapaBigNumbers,
  nivelEtapaBigNumbers,
} from "@/components/NivelInstrucaoDashboard/NivelEtapaBigNumbers";
import { NivelEtapaGrids } from "@/components/NivelInstrucaoDashboard/NivelEtapaLayout";
import {
  NIVEL_AREAS_TEXTS,
  NIVEL_ETAPA_TEXTS,
} from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NIVEL_CORIDADE_COLUMNS } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTheme";
import { NivelMapCard } from "@/components/NivelInstrucaoDashboard/NivelMapCard";
import { NivelSerieCard } from "@/components/NivelInstrucaoDashboard/NivelSerieCard";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { NIVEL_MAP_CLASSES } from "@/features/panels/nivelInstrucao/nivelInstrucaoClasses";
import { buildNivelCorIdadeGrid } from "@/features/panels/nivelInstrucao/nivelInstrucaoGroups";
import {
  emptyNivelInstrucaoSuperior,
  type NivelInstrucaoSuperiorData,
} from "@/features/panels/nivelInstrucao/nivelInstrucaoSuperior";

// O mapa é MapLibre (canvas); o dublê só guarda as props da última montagem.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

// Nordeste em 2022 no gamma (07/12/2026), reduzido.
const SUPERIOR: NivelInstrucaoSuperiorData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "BA", nome: "Bahia" }],
  municipios: [{ cdMun: "2927408", nome: "Salvador (BA)" }],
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
    { faixa: "60 anos ou mais", cor: "Branca", share: 18.2 },
  ]),
  areas: [
    { area: "Negócios, administração e direito", total: 1_321_145 },
    { area: "Saúde e bem-estar", total: 914_695 },
    { area: "Educação", total: 869_864 },
  ],
};

const STATUS = { place: "Nordeste", state: "ok" as const, onRetry: vi.fn() };

const SUP = NIVEL_ETAPA_TEXTS.sup;

// Roteiro (AL) em 2000 no gamma (07/12/2026): há adultos, mas nenhum com
// superior completo; a consulta por cor ou raça volta toda null.
const ROTEIRO_2000: NivelInstrucaoSuperiorData = {
  ...SUPERIOR,
  filters: { ano: 2000, area: "nordeste", uf: ["AL"], mun: ["2707800"] },
  resumo: { adultos: 0, total: 2_587, pct: 0 },
  corIdade: buildNivelCorIdadeGrid([]),
  areas: [],
};

const SEM_SUPERIOR =
  "Não há adultos com ensino superior completo em Roteiro (AL) · 2000.";

const MAP_PROPS = {
  selection: SUPERIOR.filters,
  onFiltersChange: vi.fn(),
};

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(640);
  panelMapRenders.length = 0;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// Abre o balão do ⓘ do card (desktop, `stubPanelBrowserApis`).
const openInfo = () =>
  fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

describe("nivelEtapaBigNumbers", () => {
  it("shows the adults with a degree and their share of all adults", () => {
    const [adultos, pct] = nivelEtapaBigNumbers(SUPERIOR, "sup");

    expect(adultos.value).toBe("4.494.747");
    expect(adultos.caption).toBe("Nordeste · 2022");
    expect(pct.label).toBe(SUP.bigNumberPct);
    expect(pct.value).toBe("13%");
  });

  // Feedback do nível de instrução (12/2026), item 26.
  it("gives each number its own ⓘ", () => {
    const [adultos, pct] = nivelEtapaBigNumbers(SUPERIOR, "sup");

    render(
      <>
        <div data-testid="adultos">{adultos.info}</div>
        <div data-testid="pct">{pct.info}</div>
      </>,
    );

    expect(screen.getByTestId("adultos").textContent).toMatch(
      /^Número de pessoas de 25 anos ou mais de idade que concluíram um curso de graduação \(ensino superior\)/,
    );
    expect(screen.getByTestId("pct").textContent).toMatch(
      /também as pessoas que cursaram ou concluíram uma pós-graduação/,
    );
  });

  it("leaves both values empty without adults in the selection", () => {
    const cells = nivelEtapaBigNumbers(
      emptyNivelInstrucaoSuperior(SUPERIOR.filters),
      "sup",
    );

    expect(cells.map((cell) => cell.value)).toEqual([null, null]);
  });

  it("titles the cards for the level", () => {
    expect(
      nivelEtapaBigNumbers(SUPERIOR, "fund").map((cell) => cell.label),
    ).toEqual([
      "Adultos com fundamental completo",
      "Percentual de adultos com fundamental completo",
    ]);
  });

  it("renders the two cards side by side", () => {
    render(<NivelEtapaBigNumbers nivel="sup" data={SUPERIOR} {...STATUS} />);

    expect(screen.getByText(SUP.bigNumber)).toBeInTheDocument();
    expect(screen.getByText("4.494.747")).toBeInTheDocument();
    expect(screen.getByText("13%")).toBeInTheDocument();
  });
});

// Feedback do nível de instrução (12/2026), itens 9, 11, 15, 20, 23 e 27.
describe("NIVEL_ETAPA_TEXTS", () => {
  it.each(["sem", "fund", "medio", "sup"] as const)(
    "%s: série em Dinâmica temporal e cor ou raça com 'por cor ou raça'",
    (nivel) => {
      expect(NIVEL_ETAPA_TEXTS[nivel].serie).toMatch(
        /^Dinâmica temporal do número de adultos /,
      );
      expect(NIVEL_ETAPA_TEXTS[nivel].corIdade).toMatch(
        / por faixa etária e por cor ou raça$/,
      );
    },
  );
});

describe("NivelSerieCard", () => {
  it("opens the superior series ⓘ", async () => {
    render(<NivelSerieCard nivel="sup" data={SUPERIOR} {...STATUS} />);
    openInfo();

    expect(
      await screen.findByText(
        /Essa categoria contempla as pessoas que concluíram um curso de graduação/,
      ),
    ).toBeInTheDocument();
  });

  it("labels each census in millions, with the three years in the subtitle", () => {
    render(<NivelSerieCard nivel="sup" data={SUPERIOR} {...STATUS} />);

    expect(screen.getByText(SUP.serie)).toBeInTheDocument();
    expect(
      screen.getByText("Nordeste · 2000, 2010 e 2022"),
    ).toBeInTheDocument();
    ["0,8 Mi", "2,0 Mi", "4,5 Mi", "0 Mi"].forEach((label) =>
      expect(screen.getByText(label)).toBeInTheDocument(),
    );
  });
});

describe("NivelMapCard", () => {
  it("opens the level's own map ⓘ", async () => {
    render(
      <NivelMapCard nivel="fund" data={SUPERIOR} {...MAP_PROPS} {...STATUS} />,
    );
    openInfo();

    expect(
      await screen.findByText(
        /cujo nível de escolaridade mais alto concluído é o ensino fundamental/,
      ),
    ).toBeInTheDocument();
  });

  it("paints the municipalities with the four superior classes", () => {
    render(
      <NivelMapCard nivel="sup" data={SUPERIOR} {...MAP_PROPS} {...STATUS} />,
    );

    const props = panelMapRenders[panelMapRenders.length - 1];

    expect(props).toMatchObject({ indicator: "valores", ano: 2022 });
    expect(props.values?.get("2927408")).toBe(21.4);
    expect(props.stateValues?.get("BA")).toBe(12.1);
    expect(props.classes?.map((item) => item.label)).toEqual([
      "≤ 5%",
      "5,1% a 10%",
      "10,1% a 15%",
      "> 15%",
    ]);
    expect(
      screen.getByText("Municípios · Nordeste · 2022"),
    ).toBeInTheDocument();
  });

  it("paints the map with the level's own classes", () => {
    render(
      <NivelMapCard nivel="sem" data={SUPERIOR} {...MAP_PROPS} {...STATUS} />,
    );

    const props = panelMapRenders[panelMapRenders.length - 1];

    expect(props.classes).toEqual(NIVEL_MAP_CLASSES.sem);
    expect(props.valueLabel).toBe(
      "Adultos sem instrução ou fundamental incompleto",
    );
    expect(
      screen.getByText(
        "Percentual de adultos sem instrução ou fundamental incompleto",
      ),
    ).toBeInTheDocument();
  });
});

describe("NivelCorIdadeCard", () => {
  it("opens the superior race ⓘ", async () => {
    render(<NivelCorIdadeCard nivel="sup" data={SUPERIOR} {...STATUS} />);
    openInfo();

    expect(
      await screen.findByText(
        /população com ensino superior completo de cada grupo de cor ou raça/,
      ),
    ).toBeInTheDocument();
  });

  it("draws one column per race in each age band", () => {
    render(<NivelCorIdadeCard nivel="sup" data={SUPERIOR} {...STATUS} />);

    expect(
      screen.getByText(
        "Nordeste · 2022 · Percentual de cada cor ou raça por idade",
      ),
    ).toBeInTheDocument();
    ["Amarela", "Branca", "Indígena", "Parda", "Preta"].forEach((raca) =>
      expect(screen.getAllByText(raca).length).toBeGreaterThan(0),
    );
    expect(nivelCorIdadeGroups(SUPERIOR)[1].values).toEqual([
      null,
      null,
      null,
      33.4,
      null,
    ]);

    // Sem "anos" no eixo nem no tooltip, em qualquer largura (Figma).
    expect(nivelCorIdadeGroups(SUPERIOR)[4].label).toBe("60 ou +");
  });

  it("warns instead of drawing bare axes when nobody has a degree", () => {
    render(
      <NivelCorIdadeCard
        nivel="sup"
        data={ROTEIRO_2000}
        {...STATUS}
        place="Roteiro (AL)"
      />,
    );

    expect(screen.getByRole("status").textContent).toBe(SEM_SUPERIOR);
    expect(
      screen.queryByRole("group", {
        name: SUP.corIdade,
      }),
    ).toBeNull();
  });

  it("names the level in the no-adults notice", () => {
    render(
      <NivelCorIdadeCard
        nivel="medio"
        data={ROTEIRO_2000}
        {...STATUS}
        place="Roteiro (AL)"
      />,
    );

    expect(screen.getByRole("status").textContent).toBe(
      "Não há adultos com ensino médio completo em Roteiro (AL) · 2000.",
    );
  });
});

describe("NivelAreasCard", () => {
  // Feedback do nível de instrução (12/2026), item 30, com o aviso de que as
  // áreas não somam o superior completo (WARNING em nivelInstrucaoTexts.ts).
  it("opens the áreas ⓘ with the mismatch warning", async () => {
    render(<NivelAreasCard data={SUPERIOR} {...STATUS} />);
    openInfo();

    expect(
      await screen.findByText(
        /ordenadas de forma decrescente pelo número de pessoas/,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/podem não bater com o total/)).toBeInTheDocument();
  });

  it("writes each area in the unit of the largest one", () => {
    render(<NivelAreasCard data={SUPERIOR} {...STATUS} />);

    expect(screen.getByText("Áreas de formação")).toBeInTheDocument();
    expect(screen.getByText("Nordeste · 2022")).toBeInTheDocument();
    ["1,32 Mi", "0,91 Mi", "0,87 Mi"].forEach((value) =>
      expect(screen.getByText(value)).toBeInTheDocument(),
    );
    expect(nivelAreasRows(SUPERIOR).map((row) => row.label)).toEqual([
      "Negócios, administração e direito",
      "Saúde e bem-estar",
      "Educação",
    ]);
  });

  it("draws the 20 px bars of the Figma, one every 30 px", () => {
    const { container } = render(
      <NivelAreasCard data={SUPERIOR} {...STATUS} />,
    );
    const bars = [...container.querySelectorAll("svg[role='group'] rect")];

    expect(bars.length).toBeGreaterThan(0);
    bars.forEach((bar) => expect(bar.getAttribute("height")).toBe("20"));
  });

  it("warns instead of drawing an empty chart without the census sample", () => {
    render(
      <NivelAreasCard
        data={{ ...SUPERIOR, areas: [] }}
        {...STATUS}
        place="Salvador (BA)"
      />,
    );

    expect(screen.getByRole("status").textContent).toBe(
      "Não há dados de áreas de formação para Salvador (BA) · 2022.",
    );
  });

  it("says nobody has a degree, not that the sample is missing", () => {
    render(
      <NivelAreasCard data={ROTEIRO_2000} {...STATUS} place="Roteiro (AL)" />,
    );

    expect(screen.getByRole("status").textContent).toBe(SEM_SUPERIOR);
  });
});

describe("superior cards on error", () => {
  const CARDS = [NivelSerieCard, NivelCorIdadeCard];

  it.each(CARDS)("offers Tentar de novo ($name)", (Card) => {
    const onRetry = vi.fn();

    render(
      <Card
        nivel="sup"
        data={SUPERIOR}
        place="Nordeste"
        state="error"
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("offers Tentar de novo on the areas", () => {
    const onRetry = vi.fn();

    render(
      <NivelAreasCard
        data={SUPERIOR}
        place="Nordeste"
        state="error"
        onRetry={onRetry}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("offers Tentar de novo on the map and the big numbers", () => {
    const onRetry = vi.fn();

    render(
      <>
        <NivelEtapaBigNumbers
          nivel="sup"
          data={SUPERIOR}
          state="error"
          onRetry={onRetry}
        />
        <NivelMapCard
          nivel="sup"
          data={SUPERIOR}
          {...MAP_PROPS}
          state="error"
          onRetry={onRetry}
        />
      </>,
    );

    const buttons = screen.getAllByRole("button", { name: "Tentar de novo" });

    buttons.forEach((button) => fireEvent.click(button));
    expect(buttons.length).toBe(3);
    expect(onRetry).toHaveBeenCalledTimes(3);
  });
});

describe("NivelEtapaGrids", () => {
  const GRIDS = {
    ...STATUS,
    ...MAP_PROPS,
    nivel: "medio" as const,
    data: SUPERIOR,
    states: {
      bigNumbers: "ok",
      serie: "ok",
      map: "ok",
      corIdade: "ok",
    } as const,
  };

  const corIdadeCard = () =>
    screen.getByText(NIVEL_ETAPA_TEXTS.medio.corIdade).closest("article");

  it("stretches the race chart to the map without the areas slot", () => {
    render(<NivelEtapaGrids {...GRIDS} />);

    expect(corIdadeCard()?.parentElement?.children).toHaveLength(1);
    expect(screen.queryByText(NIVEL_AREAS_TEXTS.title)).toBeNull();
  });

  it("puts the slot below the race chart", () => {
    render(<NivelEtapaGrids {...GRIDS} belowCorIdade={<p>Áreas</p>} />);

    expect(corIdadeCard()?.nextElementSibling?.textContent).toBe("Áreas");
  });

  // O jsdom não tem layout: a altura "medida" é a que o card teria ao lado
  // do mapa, acima de 1000 px.
  const corIdadeChartBeside = (belowCorIdade?: ReactNode) => {
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(560);
    render(<NivelEtapaGrids {...GRIDS} belowCorIdade={belowCorIdade} />);

    return screen.getByRole("group", {
      name: NIVEL_ETAPA_TEXTS.medio.corIdade,
    });
  };

  it("draws the race chart down to the map's height without the slot", () => {
    expect(corIdadeChartBeside()).toHaveAttribute("height", "560");
  });

  // A altura própria é a do Figma (NIVEL_CORIDADE_COLUMNS), não os 220 px
  // anteriores às medidas de 09/12/2026.
  it("keeps the race chart at its own height above the slot", () => {
    expect(corIdadeChartBeside(<p>Áreas</p>)).toHaveAttribute(
      "height",
      String(NIVEL_CORIDADE_COLUMNS.height),
    );
  });
});
