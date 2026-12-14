import { act, screen } from "@testing-library/react";
import type { FeatureCollection } from "geojson";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  JOAO_PESSOA,
  PETROLINA,
  RECIFE,
} from "@/components/PanelMap/panelMapFixtures";
import { renderPanelMap } from "@/components/PanelMap/renderPanelMap";
import type { QgisClass } from "@/features/panelMap/geodataTypes";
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
