import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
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
import type { UcContorno } from "@/features/panels/conservacao/conservacaoUnidadeContorno";
import type { UcUnidade } from "@/features/panels/conservacao/conservacaoUnidadePanel";

const MENU = {
  share: { path: "/demo/unidades-de-conservacao?uc=261928", chips: [] },
  catalogHref: null,
  imageSource: "CNUC",
};

// O enquadramento da APA Aldeia-Beberibe, como `buildUcContorno` o devolveria.
const CONTORNO: UcContorno = {
  bounds: [
    [-35.2, -8.1],
    [-34.9, -7.7],
  ],
};

// O jsdom não tem WebGL: o motor é falso e fica pronto na hora.
const engine = vi.hoisted(() => ({ setBasemap: vi.fn(), create: vi.fn() }));

vi.mock("@/lib/ucMapEngine", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ucMapEngine")>()),
  createUcMapEngine: engine.create,
}));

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
    vi.clearAllMocks();
    engine.create.mockImplementation((_, { onReady }) => {
      onReady({ setBasemap: engine.setBasemap });

      return () => {};
    });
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
        "O contorno desta Unidade de Conservação não está disponível.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /tela cheia/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Mais opções/ })).toBeNull();
  });

  it("maps the unit with the municipal borders", () => {
    renderCard(MapaComContorno);

    expect(
      screen.getByRole("region", {
        name: "Mapa de Área de Proteção Ambiental Aldeia-Beberibe",
      }),
    ).toBeInTheDocument();
    expect(engine.create.mock.calls[0][1]).toMatchObject({
      ucUrl: "/api/geodata/vector/ucs/261928.geojson",
      divisasUrl: "/api/geodata/vector/divisas_municipais.geojson",
      bounds: CONTORNO.bounds,
      cooperative: true,
      basemap: "padrao",
    });
    expect(screen.getByText("Área da unidade")).toBeInTheDocument();
    expect(screen.getByText("Limites municipais")).toBeInTheDocument();
  });

  it("draws another map when the unit changes", () => {
    const card = (cdCnuc: string) => (
      <ProtoCardMenuContext.Provider value={MENU}>
        <MapaComContorno
          unidade={{ ...ALDEIA_BEBERIBE, cdCnuc }}
          state="ok"
          onRetry={() => {}}
        />
      </ProtoCardMenuContext.Provider>
    );
    const { rerender } = render(card("261928"));

    rerender(card("8"));

    expect(engine.create).toHaveBeenCalledTimes(2);
    expect(engine.create.mock.calls[1][1]).toMatchObject({
      ucUrl: "/api/geodata/vector/ucs/8.geojson",
    });
  });

  it("explains when the browser cannot draw the map", () => {
    engine.create.mockImplementation((_, { onError }) => {
      onError(new Error("WebGL"));

      return () => {};
    });
    renderCard(MapaComContorno);

    expect(screen.getByText(/Mapa indisponível/)).toBeInTheDocument();
  });

  it("opens the fullscreen map on the basemap of the card", () => {
    renderCard(MapaComContorno);

    fireEvent.click(screen.getByRole("button", { name: "Satélite" }));
    expect(engine.setBasemap).toHaveBeenLastCalledWith("satelite");
    fireEvent.click(
      screen.getByRole("button", { name: "Abrir mapa em tela cheia" }),
    );

    expect(
      within(screen.getByRole("dialog")).getByRole("region", {
        name: "Mapa de Área de Proteção Ambiental Aldeia-Beberibe",
      }),
    ).toBeInTheDocument();
    expect(engine.create.mock.calls[1][1]).toMatchObject({
      cooperative: false,
      basemap: "satelite",
    });
  });

  it("offers the map image", () => {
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
