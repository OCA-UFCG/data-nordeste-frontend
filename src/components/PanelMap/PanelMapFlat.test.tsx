import { screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { renderPanelMap } from "@/components/PanelMap/renderPanelMap";

const NORDESTE_UFS = ["MA", "PI", "CE", "RN", "PB", "PE", "AL", "SE", "BA"];

// Mapa chapado (Cisternas): o card é `cooperative`; a tela cheia não.
describe("PanelMap variant flat", () => {
  it("no card, monta o motor chapado sem controles", async () => {
    const { factory } = await renderPanelMap({
      variant: "flat",
      cooperative: true,
    });

    expect(factory.options).toMatchObject({
      flat: true,
      controls: false,
    });
  });

  it("na tela cheia (não cooperativo), mantém os controles de zoom", async () => {
    const { factory } = await renderPanelMap({
      variant: "flat",
      cooperative: false,
    });

    expect(factory.options).toMatchObject({
      flat: true,
      controls: true,
    });
  });

  it("não mostra o seletor de basemap", async () => {
    await renderPanelMap({ variant: "flat", cooperative: true });

    expect(
      screen.queryByRole("button", { name: "Satélite" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Padrão" }),
    ).not.toBeInTheDocument();
  });

  it("a legenda mostra só a faixa, sem a contagem", async () => {
    await renderPanelMap({ variant: "flat", cooperative: true });
    const legend = screen.getByRole("list", { name: "Legenda do mapa" });

    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["≤ R$ 500 Mi", "> R$ 500 Mi"]);
  });

  it("com flatCardZoom, mostra os controles de zoom também no card", async () => {
    const { factory } = await renderPanelMap({
      variant: "flat",
      cooperative: true,
      flatCardZoom: true,
    });

    expect(factory.options).toMatchObject({ flat: true, controls: true });
  });

  it("com flatLegendCounts, a legenda volta a mostrar a contagem", async () => {
    await renderPanelMap({
      variant: "flat",
      cooperative: true,
      flatLegendCounts: true,
    });
    const legend = screen.getByRole("list", { name: "Legenda do mapa" });

    expect(
      within(legend)
        .getAllByRole("listitem")
        .every((item) => /\(\d+\)$/.test(item.textContent ?? "")),
    ).toBe(true);
  });

  it("manda as 9 siglas do Nordeste ao motor quando a área é o Nordeste", async () => {
    const { engine } = await renderPanelMap({
      variant: "flat",
      cooperative: true,
      area: "nordeste",
    });

    await waitFor(() => expect(engine.setStateLabels).toHaveBeenCalled());
    const [labels] = engine.setStateLabels.mock.calls.at(-1) ?? [[]];

    expect(labels.map((label) => label.uf)).toEqual(NORDESTE_UFS);
  });
});

describe("PanelMap default variant (basemap)", () => {
  it("mantém o seletor de basemap, a contagem e os controles", async () => {
    const { factory } = await renderPanelMap({ cooperative: true });

    expect(
      screen.getByRole("button", { name: "Satélite" }),
    ).toBeInTheDocument();
    expect(factory.options?.flat ?? false).toBe(false);
    expect(factory.options?.controls ?? true).toBe(true);
  });

  it("não chama setStateLabels", async () => {
    const { engine } = await renderPanelMap({ cooperative: true });

    await waitFor(() => expect(engine.setSources).toHaveBeenCalled());
    expect(engine.setStateLabels).not.toHaveBeenCalled();
  });

  it("a legenda mantém a contagem entre parênteses", async () => {
    await renderPanelMap({ cooperative: true });
    const legend = screen.getByRole("list", { name: "Legenda do mapa" });

    expect(
      within(legend)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["≤ R$ 500 Mi (0)", "> R$ 500 Mi (3)"]);
  });
});
