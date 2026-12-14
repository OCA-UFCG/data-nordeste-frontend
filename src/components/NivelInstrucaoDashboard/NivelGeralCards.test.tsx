import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NivelGeralCardProps } from "@/components/NivelInstrucaoDashboard/nivelGeralCardProps";
import { NivelDonutCard } from "@/components/NivelInstrucaoDashboard/NivelDonutCard";
import { NIVEL_GERAL_CARD_TITLES } from "@/components/NivelInstrucaoDashboard/nivelInstrucaoTexts";
import { NivelMunicipiosCard } from "@/components/NivelInstrucaoDashboard/NivelMunicipiosCard";
import { NivelSexoCard } from "@/components/NivelInstrucaoDashboard/NivelSexoCard";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import type { NivelInstrucaoGeralData } from "@/features/panels/nivelInstrucao/nivelInstrucaoGeral";

// Nordeste em 2022 no gamma (07/12/2026), os números do Figma. Os municípios
// são inventados para medir o corte de 9% do % escrito no trecho.
const GERAL: NivelInstrucaoGeralData = {
  filters: { ano: 2022, area: "nordeste" },
  ufs: [{ sigla: "BA", nome: "Bahia" }],
  municipios: [{ cdMun: "2927408", nome: "Salvador (BA)" }],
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
      adultos: 1_740_000,
      niveis: { sem: 400_000, fund: 250_000, medio: 720_000, sup: 370_000 },
    },
    {
      cdMun: "2800308",
      nome: "Aracaju (SE)",
      adultos: 100,
      niveis: { sem: 50, fund: 10, medio: 32, sup: 8 },
    },
  ],
};

const props = (
  overrides: Partial<NivelGeralCardProps> = {},
): NivelGeralCardProps => ({
  data: GERAL,
  place: "Nordeste",
  state: "ok",
  onRetry: vi.fn(),
  ...overrides,
});

beforeEach(() => {
  stubPanelBrowserApis();
  stubChartWidth(640);
});
afterEach(() => vi.unstubAllGlobals());

describe("NivelDonutCard", () => {
  it("põe o total de adultos no furo e o número e o % de cada nível na tabela", () => {
    render(<NivelDonutCard {...props()} />);

    expect(
      screen.getByText(NIVEL_GERAL_CARD_TITLES.niveis),
    ).toBeInTheDocument();
    expect(screen.getByText("Nordeste · 2022")).toBeInTheDocument();
    expect(screen.getByText("34,5 Mi")).toBeInTheDocument();
    expect(screen.getByText("adultos")).toBeInTheDocument();
    expect(screen.getByText("15.410.166")).toBeInTheDocument();
    expect(screen.getByText("44,63%")).toBeInTheDocument();
    expect(screen.getByText("13,02%")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: NIVEL_GERAL_CARD_TITLES.niveis }),
    ).toHaveTextContent("4.494.747");
    expect(
      screen.getByRole("img", {
        name: "Fundamental incompleto: 15.410.166 (44,63%)",
      }),
    ).toBeInTheDocument();
  });
});

describe("NivelSexoCard", () => {
  it("agrupa as barras por sexo, com o número de adultos de cada nível", () => {
    const { container } = render(<NivelSexoCard {...props()} />);

    expect(screen.getByText(NIVEL_GERAL_CARD_TITLES.sexo)).toBeInTheDocument();
    expect(container.querySelectorAll("svg rect")).toHaveLength(8);
    expect(screen.getAllByText("Homens")).toHaveLength(1);
    expect(screen.getAllByText("Mulheres")).toHaveLength(1);
    expect(screen.getByText("7.896.667")).toBeInTheDocument();
    expect(screen.getByText("2.841.817")).toBeInTheDocument();
  });

  it("nomeia os níveis na legenda, fora do SVG", () => {
    render(<NivelSexoCard {...props()} />);

    const legend = screen.getByRole("list", { name: "Níveis de instrução" });

    expect(legend.querySelectorAll("li")).toHaveLength(4);
    expect(legend).toHaveTextContent("Superior completo");
  });

  it("põe o sexo e o nível no tooltip da barra", () => {
    const { container } = render(<NivelSexoCard {...props()} />);

    fireEvent.pointerEnter(container.querySelectorAll("svg g")[7], {
      clientX: 10,
      clientY: 10,
    });

    expect(
      screen.getByText("Mulheres · Superior completo"),
    ).toBeInTheDocument();
  });
});

describe("NivelMunicipiosCard", () => {
  it("lista os municípios com a parte de cada nível", () => {
    render(<NivelMunicipiosCard {...props()} />);

    expect(
      screen.getByText(NIVEL_GERAL_CARD_TITLES.municipios),
    ).toBeInTheDocument();
    expect(screen.getByText("Nordeste · 2022")).toBeInTheDocument();
    expect(screen.getByText("Salvador (BA)")).toBeInTheDocument();

    // Sem casa decimal no trecho, como no Figma ("41%").
    expect(screen.getByText("41%")).toBeInTheDocument();
  });

  it("escreve o % no trecho a partir de 9%", () => {
    render(<NivelMunicipiosCard {...props()} />);

    expect(screen.getByText("10%")).toBeInTheDocument();
    expect(screen.queryByText("8%")).toBeNull();
  });

  it("põe o % no início do trecho, como no Figma", () => {
    render(<NivelMunicipiosCard {...props()} />);

    const segment = screen.getByText("41%").closest("i");

    expect(segment?.className).toContain("justify-start");
  });
});

// Feedback do nível de instrução (12/2026), itens 5, 6 e 7: cada card abre o
// seu próprio ⓘ.
describe("ⓘ dos cards da aba Geral", () => {
  it.each([
    [
      "rosca",
      NivelDonutCard,
      /Os percentuais representam a proporção de pessoas/,
    ],
    ["sexo", NivelSexoCard, /comparar a distribuição de homens e mulheres/],
    [
      "municípios",
      NivelMunicipiosCard,
      /A soma dos percentuais apresentados nos rótulos/,
    ],
  ])("o card de %s mostra o texto do feedback", async (_name, Card, text) => {
    render(<Card {...props()} />);
    fireEvent.click(screen.getByRole("button", { name: "Sobre este gráfico" }));

    expect(await screen.findByText(text)).toBeInTheDocument();
  });
});

describe("cards da aba Geral em erro", () => {
  it.each([
    ["rosca", NivelDonutCard],
    ["sexo", NivelSexoCard],
    ["municípios", NivelMunicipiosCard],
  ])("o card de %s oferece Tentar de novo", (_name, Card) => {
    const onRetry = vi.fn();

    render(<Card {...props({ state: "error", onRetry })} />);
    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("esmaece o card com o dado anterior enquanto o filtro carrega", () => {
    render(<NivelSexoCard {...props({ state: "stale" })} />);

    expect(screen.getByText("7.896.667")).toBeInTheDocument();
    expect(
      screen.getByRole("article").querySelector("[aria-busy='true']"),
    ).not.toBeNull();
  });
});
