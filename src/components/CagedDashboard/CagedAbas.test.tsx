import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  CAGED_CARD_TITLES,
  CAGED_SETOR_HINT,
  CAGED_SETOR_VOLTAR,
} from "@/components/CagedDashboard/cagedTexts";
import {
  CagedDemografiaView,
  CagedSetorView,
} from "@/components/CagedDashboard/CagedViews";
import type { PanelMapProps } from "@/components/PanelMap/PanelMap";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { allCagedCards } from "@/features/panels/caged/cagedCardState";
import { CAGED_FALLBACK_PERIODOS } from "@/features/panels/caged/cagedFilters";
import { CAGED_MAP_CLASSES } from "@/features/panels/caged/cagedMapClasses";
import {
  type CagedPanelData,
  emptyCagedPanel,
} from "@/features/panels/caged/cagedPanel";
import type { CagedSetor } from "@/features/panels/caged/cagedSetor";

// O mapa municipal é MapLibre (canvas); o dublê só guarda as props.
const panelMapRenders = vi.hoisted(() => [] as PanelMapProps[]);

vi.mock("@/components/PanelMap/PanelMap", () => ({
  PanelMap: (props: PanelMapProps) => {
    panelMapRenders.push(props);

    return <div data-testid="panel-map" />;
  },
}));

const setor = (
  nome: string,
  secoes: [string, string, number][],
): CagedSetor => ({
  nome,
  admissoes: 1000,
  desligamentos: 900,
  saldo: secoes.reduce((total, [, , saldo]) => total + saldo, 0),
  secoes: secoes.map(([codigo, secaoNome, saldo]) => ({
    codigo,
    nome: secaoNome,
    admissoes: 0,
    desligamentos: 0,
    saldo,
  })),
});

// Nordeste em agosto de 2026 no gamma (05/12/2026), reduzido.
const PANEL: CagedPanelData = {
  ...emptyCagedPanel(
    { ano: 2026, area: "nordeste", mes: 8, visao: "setor" },
    CAGED_FALLBACK_PERIODOS,
  ),
  setor: {
    setores: [
      setor("Serviços", [
        ["P", "Educação", 5998],
        ["J", "Informação e Comunicação", -86],
      ]),
      setor("Indústria", [["C", "Indústrias de Transformação", 11314]]),
    ],
    ocupacoes: [
      { codigo: "717020", nome: "Servente de Obras", saldo: 4925 },
      { codigo: "411010", nome: "Assistente Administrativo", saldo: 2625 },
    ],
  },
  demografia: {
    perfil: {
      sexo: { feminino: 19196, masculino: 40160 },
      escolaridade: [{ codigo: 7, nome: "Médio Completo", saldo: 34440 }],
      faixaEtaria: [{ codigo: 99, nome: "Desconhecidos", saldo: -471 }],
      racaCor: [{ codigo: 3, nome: "Parda", saldo: 48677 }],
    },
    municipios: [
      { code: "2611606", uf: "PE", saldo: 1201 },
      { code: "2607901", uf: "PE", saldo: -80 },
    ],
  },
};

const comum = {
  data: PANEL,
  states: allCagedCards("ok"),
  onRetry: () => undefined,
};

const cardOf = (title: string) => {
  const card = screen.getByRole("heading", { name: title }).closest("article");
  if (!card)
    throw new Error(`Card "${title}" not found; expected an <article>.`);

  return within(card);
};

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(900);
  panelMapRenders.length = 0;
});

describe("CagedSetorView", () => {
  it("mostra os três cards do Figma com o aviso de clique", () => {
    render(<CagedSetorView {...comum} />);

    for (const title of [
      CAGED_CARD_TITLES.setores,
      CAGED_CARD_TITLES.fluxoSetores,
      CAGED_CARD_TITLES.ocupacoes,
    ])
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByText(CAGED_SETOR_HINT.wide)).toBeInTheDocument();
  });

  it("clicar na coluna do setor mostra as seções dele e volta", () => {
    render(<CagedSetorView {...comum} />);
    const card = cardOf(CAGED_CARD_TITLES.setores);

    fireEvent.click(
      card.getByRole("button", { name: /^Serviços: ver as atividades/ }),
    );

    expect(card.getByText("Educação")).toBeInTheDocument();
    expect(card.getByText("Nordeste · agosto de 2026 · Serviços")).toBeTruthy();
    fireEvent.click(card.getByRole("button", { name: CAGED_SETOR_VOLTAR }));
    expect(card.queryByText("Educação")).toBeNull();
  });

  it("o teclado também abre o setor", () => {
    render(<CagedSetorView {...comum} />);
    const card = cardOf(CAGED_CARD_TITLES.setores);

    fireEvent.keyDown(
      card.getByRole("button", { name: /^Indústria: ver as atividades/ }),
      { key: "Enter" },
    );

    expect(card.getByText("Indústrias de Transformação")).toBeInTheDocument();
  });

  it("no celular, os setores viram barras com o aviso de toque", () => {
    stubChartWidth(360);
    render(<CagedSetorView {...comum} />);

    expect(screen.getByText(CAGED_SETOR_HINT.narrow)).toBeInTheDocument();
  });

  it("lista as ocupações de maior saldo", () => {
    render(<CagedSetorView {...comum} />);
    const card = cardOf(CAGED_CARD_TITLES.ocupacoes);

    expect(card.getByText("Servente de Obras")).toBeInTheDocument();
    expect(card.getByText("4.925")).toBeInTheDocument();
  });
});

describe("CagedDemografiaView", () => {
  const renderDemografia = () =>
    render(
      <CagedDemografiaView
        {...comum}
        selection={PANEL.filters}
        onFiltersChange={() => undefined}
      />,
    );

  it("mostra o saldo das mulheres e o dos homens", () => {
    renderDemografia();

    expect(screen.getAllByText("19.196").length).toBeGreaterThan(0);
    expect(screen.getAllByText("40.160").length).toBeGreaterThan(0);
  });

  it("desenha as barras do perfil, com o saldo negativo", () => {
    renderDemografia();

    expect(
      cardOf(CAGED_CARD_TITLES.faixaEtaria).getByText("-471"),
    ).toBeInTheDocument();
    expect(
      cardOf(CAGED_CARD_TITLES.racaCor).getByText("Parda"),
    ).toBeInTheDocument();
  });

  it("pinta o mapa com o saldo de cada município nas faixas do Figma", () => {
    renderDemografia();
    const props = panelMapRenders.at(-1);

    expect(props?.values?.get("2607901")).toBe(-80);
    expect(props?.stateValues?.get("PE")).toBe(1121);
    expect(props?.classes).toBe(CAGED_MAP_CLASSES);
  });
});
