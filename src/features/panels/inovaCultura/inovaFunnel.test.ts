import { describe, expect, it } from "vitest";
import type { InovaEtapa } from "@/features/panels/inovaCultura/inovaCulturaSelectors";
import {
  buildInovaFunnel,
  pctInscritosTexto,
  rotuloCabeNaBarra,
} from "@/features/panels/inovaCultura/inovaFunnel";

const etapa = (key: InovaEtapa["key"], valor: number): InovaEtapa => ({
  key,
  valor,
  pctInscritos: null,
});

const FUNIL: InovaEtapa[] = [
  etapa("inscritos", 260),
  etapa("habilitados", 74),
  etapa("selecionados", 11),
];

describe("buildInovaFunnel", () => {
  it("scales bar widths proportionally to the first step", () => {
    const widths = buildInovaFunnel(FUNIL).steps.map((step) => step.bar.width);

    expect(widths[0]).toBe(660);
    expect(widths[1]).toBeCloseTo(187.85, 2);
    expect(widths[2]).toBeCloseTo(27.92, 2);
  });

  it("centres every bar at 60% of the width", () => {
    for (const step of buildInovaFunnel(FUNIL).steps) {
      expect(step.bar.x + step.bar.width / 2).toBeCloseTo(600, 1);
    }
  });

  it("spans each band across the full width", () => {
    const bands = buildInovaFunnel(FUNIL).steps.map((step) => step.band.width);

    expect(bands).toEqual([1000, 1000, 1000]);
  });

  it("produces one link between each pair of consecutive steps", () => {
    expect(buildInovaFunnel(FUNIL).links).toHaveLength(2);
  });

  it("builds the prototype cubic link from the bottom of one bar to the next", () => {
    const [first] = buildInovaFunnel(FUNIL).links;

    expect(first.startsWith("M270 100C270 134")).toBe(true);
    expect(first.endsWith("Z")).toBe(true);
  });

  it("gives a zero step the minimum bar width", () => {
    const steps = buildInovaFunnel([
      etapa("inscritos", 260),
      etapa("habilitados", 0),
    ]).steps;

    expect(steps[1].bar.width).toBe(8);
  });

  it("gives every bar the minimum width when the first step is zero", () => {
    const widths = buildInovaFunnel([
      etapa("inscritos", 0),
      etapa("habilitados", 0),
    ]).steps.map((step) => step.bar.width);

    expect(widths).toEqual([8, 8]);
  });

  it("places the label at the centre of each row", () => {
    const tops = buildInovaFunnel(FUNIL).steps.map((step) => step.labelTopPct);

    expect(tops[0]).toBeCloseTo(13.02, 2);
    expect(tops[1]).toBeCloseTo(50, 2);
    expect(tops[2]).toBeCloseTo(86.98, 2);
  });

  it("gives the bar's right edge as a percentage of the width", () => {
    const [first] = buildInovaFunnel(FUNIL).steps;

    expect(first.barRightPct).toBe(93);
  });

  it("scales the row layout when the box height differs", () => {
    const geometry = buildInovaFunnel(FUNIL, { width: 1000, height: 768 });

    expect(geometry.steps[1].band.y).toBe(284);
    expect(geometry.steps[0].band.height).toBe(200);
  });
});

describe("rotuloCabeNaBarra", () => {
  it("keeps the label outside a zero step drawn at the minimum width", () => {
    expect(rotuloCabeNaBarra(etapa("habilitados", 0), 8, 1000, 1000)).toBe(
      false,
    );
  });

  it("puts the label inside a wide enough bar", () => {
    expect(rotuloCabeNaBarra(etapa("habilitados", 74), 188, 1000, 1000)).toBe(
      true,
    );
  });

  it("measures the bar in container pixels, so a narrow screen moves it out", () => {
    expect(rotuloCabeNaBarra(etapa("habilitados", 74), 188, 1000, 400)).toBe(
      false,
    );
  });
});

describe("pctInscritosTexto", () => {
  it("drops the decimals for whole percentages", () => {
    expect(pctInscritosTexto(100)).toBe("100% dos inscritos");
  });

  it("keeps two decimals otherwise", () => {
    expect(pctInscritosTexto(28.4615)).toBe("28,46% dos inscritos");
  });
});
