import { act, screen, waitFor } from "@testing-library/react";
import type { FeatureCollection } from "geojson";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  JOAO_PESSOA,
  PETROLINA,
  RECIFE,
} from "@/components/PanelMap/panelMapFixtures";
import { renderPanelMap } from "@/components/PanelMap/renderPanelMap";
import type { QgisClass } from "@/features/panelMap/geodataTypes";
import type { StateLabel } from "@/features/panelMap/stateLabels";
import { classColorExpression } from "@/features/panelMap/qgisPaint";

afterEach(() => {
  vi.unstubAllGlobals();
});

const CLASSES: QgisClass[] = [
  { lower: 0, upper: 7, label: "≤ Média nacional (7%)", color: "#FFD65A" },
  { lower: 7, upper: 100, label: "Acima da média", color: "#943D0C" },
];

const taxas = () =>
  new Map([
    [RECIFE.code, 4.1],
    [PETROLINA.code, 12.3],
  ]);

const renderValores = () =>
  renderPanelMap({
    indicator: "valores",
    ano: 2022,
    values: taxas(),
    classes: CLASSES,
    valueLabel: "Taxa de analfabetismo",
  });

type EngineSources = { features: FeatureCollection };

const sentValues = (sources: EngineSources | undefined) =>
  Object.fromEntries(
    (sources?.features.features ?? []).map(({ properties }) => [
      properties?.code,
      properties?.v2022,
    ]),
  );

describe("PanelMap valores (números e classes do painel)", () => {
  it("pinta a malha municipal com os números do painel", async () => {
    const { engine } = await renderValores();

    expect(sentValues(engine.setSources.mock.lastCall?.[0])).toEqual({
      [RECIFE.code]: 4.1,
      [PETROLINA.code]: 12.3,
      [JOAO_PESSOA.code]: null,
    });
  });

  it("usa as classes do painel na cor e na legenda", async () => {
    const { engine } = await renderValores();

    expect(engine.setIndicatorPaint.mock.lastCall?.[0].color).toEqual(
      classColorExpression(CLASSES, 2022),
    );
    expect(
      screen.getByRole("button", { name: /Média nacional \(7%\)/ }),
    ).toBeInTheDocument();
  });

  // Regressão do desenho: fonte nova reenquadra o mapa. O painel manda um Map
  // novo a cada resposta, mesmo quando só o Estado do filtro mudou.
  it("não reenvia a malha quando os números chegam iguais", async () => {
    const { engine, rerender } = await renderValores();
    const calls = engine.setSources.mock.calls.length;

    rerender({
      values: taxas(),
      classes: CLASSES.map((item) => ({ ...item })),
    });

    expect(engine.setSources.mock.calls.length).toBe(calls);
  });

  it("reenvia a malha quando um número muda", async () => {
    const { engine, rerender } = await renderValores();

    rerender({ values: new Map([[RECIFE.code, 30]]) });

    expect(sentValues(engine.setSources.mock.lastCall?.[0])).toMatchObject({
      [RECIFE.code]: 30,
      [PETROLINA.code]: null,
    });
  });

  // Feedback do painel de Exportação (12/2026): município fora da consulta
  // não exportou nada no mês; o mapa mostra $0, sem a pílula "Sem dado".
  describe("com missingValue", () => {
    const renderComZero = () =>
      renderPanelMap({
        indicator: "valores",
        ano: 2022,
        values: taxas(),
        classes: CLASSES,
        valueLabel: "Valor FOB",
        formatValue: (value) => `$${value}`,
        missingValue: 0,
      });

    it("pinta o município ausente com o valor padrão", async () => {
      const { engine } = await renderComZero();

      expect(sentValues(engine.setSources.mock.lastCall?.[0])).toEqual({
        [RECIFE.code]: 4.1,
        [PETROLINA.code]: 12.3,
        [JOAO_PESSOA.code]: 0,
      });
      expect(screen.queryByText(/Sem dado/)).toBeNull();
    });

    it("mostra o valor padrão no tooltip do município ausente", async () => {
      const { engine } = await renderComZero();

      act(() => engine.emitHover({ props: JOAO_PESSOA, x: 0, y: 0 }));

      expect(screen.getByRole("tooltip")).toHaveTextContent("Valor FOB: $0");
    });
  });
});

// Inova Cultura: números só por UF, pintados nos estados recortados pela área.
const renderValoresPorEstado = (overrides = {}) =>
  renderPanelMap({
    indicator: "valores",
    featureLevel: "estado",
    area: "sudene",
    ano: 2022,
    values: new Map([["PE", 52]]),
    classes: CLASSES,
    valueLabel: "Projetos inscritos",
    ...overrides,
  });

describe("PanelMap valores por estado (featureLevel)", () => {
  it("monta o motor com feições de estado", async () => {
    const { factory } = await renderValoresPorEstado();

    expect(factory.options?.municipal).toBe(false);
  });

  it("pinta os estados da área com os números por sigla", async () => {
    const { engine } = await renderValoresPorEstado();

    expect(sentValues(engine.setSources.mock.lastCall?.[0])).toEqual({
      PE: 52,
      PB: null,
    });
  });

  it("sem stateLabels, não põe siglas fora do chapado", async () => {
    const { engine } = await renderValoresPorEstado();

    expect(engine.setStateLabels).not.toHaveBeenCalled();
  });

  it("com stateLabels, põe as siglas sobre o basemap", async () => {
    const { engine } = await renderValoresPorEstado({ stateLabels: true });

    await waitFor(() => expect(engine.setStateLabels).toHaveBeenCalled());
  });
});

describe("PanelMap com círculos (bubbles) e legenda própria", () => {
  const bubbles = {
    items: new Map([["PE", { value: 2, label: "2" }]]),
    color: "#993F35",
  };

  it("põe o círculo da UF no ponto da sigla e manda ao motor", async () => {
    const { engine } = await renderValoresPorEstado({ bubbles });

    await waitFor(() => expect(engine.setBubbles).toHaveBeenCalled());
    const [layer] = engine.setBubbles.mock.lastCall ?? [];

    expect(layer?.color).toBe("#993F35");
    expect(layer?.bubbles).toEqual([
      expect.objectContaining({
        code: "PE",
        lng: -37.6,
        lat: -8.4,
        label: "2",
      }),
    ]);
  });

  it("sem bubbles, não chama o motor", async () => {
    const { engine } = await renderValoresPorEstado();

    expect(engine.setBubbles).not.toHaveBeenCalled();
  });

  it("a legenda do painel substitui as pílulas de classe", async () => {
    await renderValoresPorEstado({
      legend: <p>Quanto maior o círculo, mais projetos selecionados</p>,
    });

    expect(
      screen.getByText("Quanto maior o círculo, mais projetos selecionados"),
    ).toBeInTheDocument();
    expect(screen.queryByText(CLASSES[0].label)).not.toBeInTheDocument();
  });
});

describe("PanelMap com sigla clara (lightStateLabelsOnDark)", () => {
  // CLASSES: PE com 52 cai em "Acima da média" (#943D0C, escuro).
  const siglaDe = (labels: readonly StateLabel[] | undefined, uf: string) =>
    labels?.find((label) => label.uf === uf);

  it("clareia a sigla do estado escuro", async () => {
    const { engine } = await renderValoresPorEstado({
      stateLabels: true,
      lightStateLabelsOnDark: true,
    });

    await waitFor(() => expect(engine.setStateLabels).toHaveBeenCalled());
    const [labels] = engine.setStateLabels.mock.lastCall ?? [];

    expect(siglaDe(labels, "PE")?.light).toBe(true);
    expect(siglaDe(labels, "PB")?.light).toBeUndefined();
  });

  it("sem a prop, todas as siglas ficam como sempre", async () => {
    const { engine } = await renderValoresPorEstado({ stateLabels: true });

    await waitFor(() => expect(engine.setStateLabels).toHaveBeenCalled());
    const [labels] = engine.setStateLabels.mock.lastCall ?? [];

    expect(labels?.some((label) => label.light)).toBe(false);
  });
});

describe("PanelMap com tooltip do painel (renderTooltip)", () => {
  const PE_FEATURE = { code: "PE", name: "Pernambuco", uf: "PE", sudene: 1 };

  it("desenha o tooltip do painel com o alvo e o ponteiro na janela", async () => {
    const renderTooltip = vi.fn(() => <p>Detalhes do projeto</p>);
    const { engine } = await renderValoresPorEstado({ renderTooltip });

    act(() =>
      engine.emitHover({
        props: PE_FEATURE,
        x: 5,
        y: 5,
        clientX: 300,
        clientY: 200,
      }),
    );

    expect(screen.getByText("Detalhes do projeto")).toBeInTheDocument();
    expect(renderTooltip).toHaveBeenLastCalledWith(
      expect.objectContaining({
        code: "PE",
        level: "feicao",
        at: { x: 300, y: 200 },
      }),
    );
  });

  it("com null do painel, fica o tooltip padrão", async () => {
    const { engine } = await renderValoresPorEstado({
      renderTooltip: () => null,
    });

    act(() =>
      engine.emitHover({
        props: PE_FEATURE,
        x: 5,
        y: 5,
        clientX: 300,
        clientY: 200,
      }),
    );

    expect(screen.getByRole("tooltip")).toHaveTextContent("Projetos inscritos");
  });
});
