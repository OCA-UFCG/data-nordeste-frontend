import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { ConservacaoUnidadeBigNumbers } from "@/components/ConservacaoDashboard/ConservacaoUnidadeBigNumbers";
import { ConservacaoUnidadeInstrumentosCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeInstrumentosCard";
import { ConservacaoUnidadeMapaCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadeMapaCard";
import { ConservacaoUnidadePopulacaoCard } from "@/components/ConservacaoDashboard/ConservacaoUnidadePopulacaoCard";
import { ALDEIA_BEBERIBE } from "@/components/ConservacaoDashboard/conservacaoUnidadeTestFixtures";
import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";

const MENU = {
  share: { path: "/demo/unidades-de-conservacao?uc=261928", chips: [] },
  catalogHref: null,
  imageSource: "CNUC",
};

// Quadrado achatado (2:1), como `buildUcContorno` o devolveria.
const CONTORNO = { viewBox: "0 0 1000 500", d: "M0 0L1000 0L1000 500L0 500Z" };

const MapaSemContorno = (props: {
  unidade: UcUnidade;
  state: PanelCardState;
  onRetry: () => void;
}) => <ConservacaoUnidadeMapaCard {...props} contorno={null} />;

const MapaComContorno = (props: {
  unidade: UcUnidade;
  state: PanelCardState;
  onRetry: () => void;
}) => <ConservacaoUnidadeMapaCard {...props} contorno={CONTORNO} />;

type CardComponent = (props: {
  unidade: UcUnidade;
  state: PanelCardState;
  onRetry: () => void;
}) => ReactNode;

const renderCard = (
  Card: CardComponent,
  unidade: UcUnidade = ALDEIA_BEBERIBE,
  state: PanelCardState = "ok",
) =>
  render(
    <ProtoCardMenuContext.Provider value={MENU}>
      <Card unidade={unidade} state={state} onRetry={() => {}} />
    </ProtoCardMenuContext.Provider>,
  );

describe("UcUnidade cards", () => {
  // O gráfico de barras só desenha com a largura medida (594 px no Figma).
  beforeEach(() => {
    stubPanelBrowserApis();
    stubChartWidth(594);
  });

  it("shows the six big numbers of the unit", () => {
    renderCard(ConservacaoUnidadeBigNumbers);

    for (const value of [
      "31,7 mil",
      "2010",
      "Uso Sustentável",
      "Área de Proteção Ambiental",
      "Estadual",
      "Mata Atlântica",
    ]) {
      expect(screen.getByText(value)).toBeInTheDocument();
    }

    // Só o nome: a revisão de 14/12/2026 tirou a fonte dos big numbers.
    expect(screen.getAllByText("Aldeia-Beberibe")).toHaveLength(6);
    expect(screen.queryByText(/CNUC/)).toBeNull();
  });

  it("keeps the map card on the no-data notice", () => {
    renderCard(MapaSemContorno);

    expect(
      screen.getByRole("heading", {
        name: "Delimitação territorial da Unidade de Conservação",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByText("Área de Proteção Ambiental Aldeia-Beberibe")[0],
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "O contorno das Unidades de Conservação ainda não está disponível.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /tela cheia/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Mais opções/ })).toBeNull();
  });

  it("draws the unit outline", () => {
    renderCard(MapaComContorno);
    const outline = screen.getByRole("img", {
      name: "Contorno de Área de Proteção Ambiental Aldeia-Beberibe",
    });

    expect(outline).toHaveAttribute("viewBox", "0 0 1000 500");
    expect(outline.querySelector("path")).toHaveAttribute("d", CONTORNO.d);
    expect(outline.querySelector("path")).toHaveAttribute("fill", "#9db360");

    // Buracos vazados: com `nonzero` o anel interno seria pintado.
    expect(outline.querySelector("path")).toHaveAttribute(
      "fill-rule",
      "evenodd",
    );
    expect(screen.getByText("Área da unidade")).toBeInTheDocument();
    expect(
      screen.queryByText(
        "O contorno das Unidades de Conservação ainda não está disponível.",
      ),
    ).toBeNull();
  });

  it("opens the outline in fullscreen", () => {
    renderCard(MapaComContorno);

    fireEvent.click(
      screen.getByRole("button", { name: "Abrir mapa em tela cheia" }),
    );

    expect(
      within(screen.getByRole("dialog")).getByRole("img", {
        name: "Contorno de Área de Proteção Ambiental Aldeia-Beberibe",
      }),
    ).toBeInTheDocument();
  });

  it("offers the outline image", () => {
    renderCard(MapaComContorno);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Mais opções: Delimitação territorial da Unidade de Conservação",
      }),
    );

    expect(
      screen.getByRole("button", { name: "Baixar imagem" }),
    ).toBeInTheDocument();
  });

  it("lists the management instruments in the Figma order", () => {
    renderCard(ConservacaoUnidadeInstrumentosCard);
    const [head, ...rows] = screen.getAllByRole("row");

    expect(
      within(head).getByRole("columnheader", { name: /Instrumento de Gestão/ }),
    ).toHaveAttribute("aria-sort", "descending");
    expect(rows.map((row) => row.textContent)).toEqual([
      "Programa Projeto Gestão Integrada e Reconhecimento InternacionalSem informação",
      "Plano de ManejoPortaria 166/2013 de 08/11/2013",
      "Lei de CriaçãoDecreto 34.692/2010 de 17/03/2010",
      "Formação do Conselho GestorPortaria 076/2018 de 08/06/2018",
    ]);
  });

  it("draws the population bars", () => {
    renderCard(ConservacaoUnidadePopulacaoCard);

    expect(screen.getByText("58.818")).toBeInTheDocument();
    expect(screen.getByText("108")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("uses the thick bars of the Figma", () => {
    const { container } = renderCard(ConservacaoUnidadePopulacaoCard);

    expect(container.querySelector("svg rect")).toHaveAttribute("height", "76");
  });

  it("explains missing indigenous and quilombola counts", () => {
    renderCard(ConservacaoUnidadePopulacaoCard, {
      ...ALDEIA_BEBERIBE,
      popIndigena: null,
      popQuilombola: null,
    });

    expect(
      screen.getByText(
        "Sem dado de população indígena e quilombola para esta UC.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("Indígena")).toBeNull();
  });

  it("replaces the chart when the population is missing", () => {
    renderCard(ConservacaoUnidadePopulacaoCard, {
      ...ALDEIA_BEBERIBE,
      popTotal: null,
    });

    expect(
      screen.getByText("Sem dado de população para esta UC."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Total")).toBeNull();
  });

  it.each([
    ["big numbers", ConservacaoUnidadeBigNumbers],
    ["map", MapaSemContorno],
    ["instruments", ConservacaoUnidadeInstrumentosCard],
    ["population", ConservacaoUnidadePopulacaoCard],
  ] as const)("shows the retry button on the %s error", (_, Card) => {
    renderCard(Card, ALDEIA_BEBERIBE, "error");

    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }).length,
    ).toBeGreaterThan(0);
  });
});
