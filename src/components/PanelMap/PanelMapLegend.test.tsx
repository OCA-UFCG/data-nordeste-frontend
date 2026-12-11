import { fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  PETROLINA,
  RECIFE,
  STYLES_FIXTURE,
} from "@/components/PanelMap/panelMapFixtures";
import { renderPanelMap } from "@/components/PanelMap/renderPanelMap";
import {
  classHighlightFilter,
  classMembersFilter,
} from "@/features/panelMap/classHighlight";
import type { QgisClass } from "@/features/panelMap/geodataTypes";

afterEach(() => {
  vi.unstubAllGlobals();
});

const PIB_CLASSES = STYLES_FIXTURE.indicators.pib.classes;

const chip = (name: RegExp) => screen.getByRole("button", { name });

// Uma taxa em cada classe, para as duas pílulas terem município: no GeoJSON
// de teste o PIB de 2023 só tem municípios acima de R$ 500 Mi, e a pílula sem
// município não destaca (ver "destaque na aridez").
const TAXA_CLASSES: QgisClass[] = [
  { lower: 0, upper: 7, label: "Até 7%", color: "#FFD65A" },
  { lower: 7, upper: 100, label: "Acima de 7%", color: "#943D0C" },
];

const renderTaxas = () =>
  renderPanelMap({
    indicator: "valores",
    ano: 2022,
    values: new Map([
      [RECIFE.code, 4.1],
      [PETROLINA.code, 12.3],
    ]),
    classes: TAXA_CLASSES,
    valueLabel: "Taxa",
  });

describe("PanelMapLegend destaque da classe", () => {
  it("mouse numa pílula destaca a classe no mapa; sair desfaz", async () => {
    const { engine } = await renderPanelMap();

    fireEvent.pointerEnter(chip(/> R\$ 500 Mi/), { pointerType: "mouse" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(PIB_CLASSES, 2023, 1),
    );

    fireEvent.pointerLeave(chip(/> R\$ 500 Mi/), { pointerType: "mouse" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(null);
  });

  // O Safari não foca botões no toque: o toque alterna o destaque.
  it("tocar uma pílula alterna o destaque", async () => {
    const { engine } = await renderPanelMap();

    fireEvent.pointerUp(chip(/> R\$ 500 Mi/), { pointerType: "touch" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(PIB_CLASSES, 2023, 1),
    );

    fireEvent.pointerUp(chip(/> R\$ 500 Mi/), { pointerType: "touch" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(null);
  });

  it("o clique do mouse não alterna (o mouse destaca pelo hover)", async () => {
    const { engine } = await renderPanelMap();

    fireEvent.pointerUp(chip(/> R\$ 500 Mi/), { pointerType: "mouse" });

    expect(engine.setClassHighlight).not.toHaveBeenCalledWith(
      expect.anything(),
    );
  });

  it("tirar o mouse não desfaz o destaque da pílula com foco", async () => {
    const { engine } = await renderTaxas();

    fireEvent.focus(chip(/Até 7%/));
    fireEvent.pointerEnter(chip(/Acima de 7%/), { pointerType: "mouse" });
    fireEvent.pointerLeave(chip(/Acima de 7%/), { pointerType: "mouse" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(TAXA_CLASSES, 2022, 0),
    );
  });

  it("o toque não destaca pelo ponteiro (o foco é que destaca)", async () => {
    const { engine } = await renderPanelMap();

    fireEvent.pointerEnter(chip(/> R\$ 500 Mi/), { pointerType: "touch" });

    expect(engine.setClassHighlight).not.toHaveBeenCalledWith(
      expect.anything(),
    );
  });

  it("o foco do teclado destaca; perder o foco desfaz", async () => {
    const { engine } = await renderTaxas();

    fireEvent.focus(chip(/Até 7%/));

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(TAXA_CLASSES, 2022, 0),
    );

    fireEvent.blur(chip(/Até 7%/));

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(null);
  });

  it("a pílula Sem dado destaca as feições sem valor", async () => {
    const { engine } = await renderPanelMap({ ano: 2022 });

    fireEvent.focus(chip(/Sem dado/));

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(PIB_CLASSES, 2022, "nodata"),
    );
  });

  it("trocar o ano com a pílula destacada refaz o filtro do ano novo", async () => {
    const { engine, rerender } = await renderTaxas();

    fireEvent.focus(chip(/Acima de 7%/));
    rerender({ ano: 2021 });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classHighlightFilter(TAXA_CLASSES, 2021, 1),
    );
  });

  it("as pílulas descrevem o destaque para leitores de tela", async () => {
    await renderTaxas();

    expect(chip(/Até 7%/)).toHaveAccessibleDescription(
      "Passe o mouse, toque ou leve o foco a uma classe para destacá-la no mapa.",
    );
  });
});

describe("PanelMapLegend destaque na aridez", () => {
  const aridezMap = {
    indicator: "aridez",
    ano: 2021,
    formatValue: (value: number) => `${value}%`,
    label: "Mapa do índice de aridez",
  } as const;

  it("destaca todos os municípios com área na classe da pílula", async () => {
    const classMembers = new Map([
      [3, [RECIFE.code, PETROLINA.code]],
      [2, [PETROLINA.code]],
    ]);
    const { engine } = await renderPanelMap({ ...aridezMap, classMembers });

    fireEvent.pointerEnter(chip(/Semiárido/), { pointerType: "mouse" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classMembersFilter(classMembers, 3),
    );
    expect(classMembersFilter(classMembers, 3)).toEqual([
      "in",
      ["get", "code"],
      ["literal", [RECIFE.code, PETROLINA.code]],
    ]);
  });

  it("sem os municípios por classe, a pílula não destaca nada", async () => {
    const { engine } = await renderPanelMap(aridezMap);

    fireEvent.focus(chip(/Árido/));

    expect(engine.setClassHighlight).not.toHaveBeenCalledWith(
      expect.anything(),
    );
  });

  // Regressão: o "Árido (0)" de 1991 deixava o mapa inteiro cinza, como se
  // tivesse quebrado.
  it("a pílula com 0 municípios não destaca e fica marcada como inativa", async () => {
    const { engine } = await renderPanelMap({
      ...aridezMap,
      classCounts: new Map([[3, 2]]),
      classMembers: new Map([[3, [RECIFE.code, PETROLINA.code]]]),
    });

    fireEvent.pointerEnter(chip(/Árido \(0\)/), { pointerType: "mouse" });
    fireEvent.pointerUp(chip(/Árido \(0\)/), { pointerType: "touch" });
    fireEvent.focus(chip(/Árido \(0\)/));

    expect(chip(/Árido \(0\)/)).toHaveAttribute("aria-disabled", "true");
    expect(chip(/Árido \(0\)/)).not.toHaveAccessibleDescription();
    expect(engine.setClassHighlight).not.toHaveBeenCalledWith(
      expect.anything(),
    );
  });

  it("a pílula tocada que fica com 0 no ano novo desfaz o destaque", async () => {
    const classMembers = new Map([[2, [PETROLINA.code]]]);
    const { engine, rerender } = await renderPanelMap({
      ...aridezMap,
      classCounts: new Map([[2, 1]]),
      classMembers,
    });

    fireEvent.pointerUp(chip(/Árido \(1\)/), { pointerType: "touch" });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(
      classMembersFilter(classMembers, 2),
    );

    rerender({ ano: 1991, classCounts: new Map(), classMembers: new Map() });

    expect(engine.setClassHighlight).toHaveBeenLastCalledWith(null);
  });
});

// Fake do adaptador que decodifica o PNG num canvas (o jsdom não tem canvas):
// devolve uma URL que diz o PNG e a classe pedidos.
class AridezClassImageFake {
  readonly requests: { url: string; value: number }[] = [];

  readonly imageUrl = async (url: string, _palette: unknown, value: number) => {
    this.requests.push({ url, value });

    return `blob:${url}#classe-${value}`;
  };
}

const aridezClassImage = vi.hoisted(() => ({
  fake: undefined as AridezClassImageFake | undefined,
}));

vi.mock("@/lib/panelMap/aridezClassImage", () => ({
  aridezClassImageUrl: (url: string, palette: unknown, value: number) =>
    aridezClassImage.fake?.imageUrl(url, palette, value) ??
    Promise.resolve(url),
}));

// Feedback dos painéis (10/12/2026): o filtro da legenda mostra só os pixels
// da classe, não o município inteiro com as outras classes.
describe("PanelMapLegend raster da classe na aridez", () => {
  const RASTER = "/api/geodata/raster/aridez_2020_nordeste.png";
  const aridezMap = {
    indicator: "aridez",
    ano: 2021,
    formatValue: (value: number) => `${value}%`,
    label: "Mapa do índice de aridez",
    classMembers: new Map([[3, [RECIFE.code]]]),
  } as const;

  it("a pílula troca o raster pelo só com os pixels da classe; sair volta ao inteiro", async () => {
    aridezClassImage.fake = new AridezClassImageFake();
    const { engine } = await renderPanelMap(aridezMap);

    fireEvent.pointerEnter(chip(/Semiárido/), { pointerType: "mouse" });

    await vi.waitFor(() =>
      expect(engine.setAridez).toHaveBeenLastCalledWith(
        expect.objectContaining({ url: `blob:${RASTER}#classe-3` }),
      ),
    );
    expect(aridezClassImage.fake.requests).toEqual([{ url: RASTER, value: 3 }]);

    fireEvent.pointerLeave(chip(/Semiárido/), { pointerType: "mouse" });

    expect(engine.setAridez).toHaveBeenLastCalledWith(
      expect.objectContaining({ url: RASTER }),
    );
  });
});
