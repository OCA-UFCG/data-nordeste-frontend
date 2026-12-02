import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { ProtoCardMenuContext } from "@/components/ProtoPanel/ProtoCardMenu";
import {
  stubChartWidth,
  stubPanelBrowserApis,
} from "@/components/ProtoPanel/protoBrowserFakes";
import { UcBigNumbers } from "@/components/UcDashboard/UcBigNumbers";
import { UcInstrumentosCard } from "@/components/UcDashboard/UcInstrumentosCard";
import { UcMapaCard } from "@/components/UcDashboard/UcMapaCard";
import { UcPopulacaoCard } from "@/components/UcDashboard/UcPopulacaoCard";
import { ALDEIA_BEBERIBE } from "@/components/UcDashboard/ucTestFixtures";
import type { PanelCardState } from "@/features/panels/panelCardState";
import type { UcUnidade } from "@/features/panels/ucs/ucUnidadePanel";

const MENU = {
  share: { path: "/demo/unidades-de-conservacao?uc=261928", chips: [] },
  catalogHref: null,
  imageSource: "CNUC",
};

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
    renderCard(UcBigNumbers);

    for (const value of [
      "31,7 Mil",
      "2010",
      "Uso Sustentável",
      "Área de Proteção Ambiental",
      "Estadual",
      "Mata Atlântica",
    ]) {
      expect(screen.getByText(value)).toBeInTheDocument();
    }
    expect(screen.getAllByText("Aldeia-Beberibe · 2025")).toHaveLength(6);
  });

  it("keeps the map card on the no-data notice", () => {
    renderCard(UcMapaCard);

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

  it("lists the management instruments in the Figma order", () => {
    renderCard(UcInstrumentosCard);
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
    renderCard(UcPopulacaoCard);

    expect(screen.getByText("58.818")).toBeInTheDocument();
    expect(screen.getByText("108")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("uses the thick bars of the Figma", () => {
    const { container } = renderCard(UcPopulacaoCard);

    expect(container.querySelector("svg rect")).toHaveAttribute("height", "76");
  });

  it("explains missing indigenous and quilombola counts", () => {
    renderCard(UcPopulacaoCard, {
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
    renderCard(UcPopulacaoCard, { ...ALDEIA_BEBERIBE, popTotal: null });

    expect(
      screen.getByText("Sem dado de população para esta UC."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Total")).toBeNull();
  });

  it.each([
    ["big numbers", UcBigNumbers],
    ["map", UcMapaCard],
    ["instruments", UcInstrumentosCard],
    ["population", UcPopulacaoCard],
  ] as const)("shows the retry button on the %s error", (_, Card) => {
    renderCard(Card, ALDEIA_BEBERIBE, "error");

    expect(
      screen.getAllByRole("button", { name: "Tentar de novo" }).length,
    ).toBeGreaterThan(0);
  });
});
